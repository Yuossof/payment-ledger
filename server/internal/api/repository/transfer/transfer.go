package transfer

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/Yuossof/internal/db"
	"github.com/Yuossof/internal/domain"
	"github.com/Yuossof/internal/domain/entity"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct {
	queries *db.Queries
	db      *pgxpool.Pool
}

func NewRepository(queries *db.Queries, pool *pgxpool.Pool) *Repository {
	return &Repository{
		queries: queries,
		db:      pool,
	}
}

func (r *Repository) CreateTransfer(
	ctx context.Context,
	data entity.Transfer,
	userID string,
	idempotencyKey string,
	requestHash string,
) (db.Transfer, error) {
	var userUUID pgtype.UUID
	if err := userUUID.Scan(userID); err != nil {
		return db.Transfer{}, domain.ErrInvalidUUID
	}

	var fromAccountID pgtype.UUID
	if err := fromAccountID.Scan(data.FromAccountID); err != nil {
		return db.Transfer{}, domain.ErrInvalidUUID
	}

	var toAccountID pgtype.UUID
	if err := toAccountID.Scan(data.ToAccountID); err != nil {
		return db.Transfer{}, domain.ErrInvalidUUID
	}

	var key pgtype.Text
	if err := key.Scan(idempotencyKey); err != nil {
		return db.Transfer{}, domain.ErrInvalidIdempotencyKey
	}

	tx, err := r.db.Begin(ctx)
	if err != nil {
		return db.Transfer{}, err
	}

	defer tx.Rollback(ctx)

	qtx := r.queries.WithTx(tx)

	tr, err := qtx.CreateTransfer(ctx, db.CreateTransferParams{
		CreatedBy:      userUUID,
		FromAccountID:  fromAccountID,
		ToAccountID:    toAccountID,
		Amount:         int64(data.Amount),
		IdempotencyKey: key,
		RequestHash:    pgtype.Text{String: requestHash, Valid: true},
	})

	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) &&
			pgErr.Code == "23505" &&
			pgErr.ConstraintName == "transfers_user_id_idempotency_key_idx" {
			if rollbackErr := tx.Rollback(ctx); rollbackErr != nil && !errors.Is(rollbackErr, pgx.ErrTxClosed) {
				return db.Transfer{}, fmt.Errorf("rollback duplicate transfer transaction: %w", rollbackErr)
			}

			existing, lookupErr := r.GetTransferByIdempotencyKey(ctx, userID, idempotencyKey)
			if lookupErr != nil {
				return db.Transfer{}, lookupErr
			}
			if existing == nil {
				return db.Transfer{}, fmt.Errorf("idempotency key conflict without existing transfer")
			}
			if !existing.RequestHash.Valid || existing.RequestHash.String != requestHash {
				return db.Transfer{}, domain.ErrIdempotencyConflict
			}
			return *existing, nil
		}
		return db.Transfer{}, err
	}

	rowsAffected, err := qtx.DeductBalance(ctx, db.DeductBalanceParams{
		ID:      fromAccountID,
		Balance: int64(data.Amount),
	})

	if err != nil {
		return db.Transfer{}, err
	}

	if rowsAffected == 0 {
		return db.Transfer{}, domain.ErrInsufficientBalance
	}

	if rowsAffected != 1 {
		return db.Transfer{}, fmt.Errorf("deduct balance affected %d rows, expected 1", rowsAffected)
	}

	rowsAffected, err = qtx.AddBalance(ctx, db.AddBalanceParams{
		ID:      toAccountID,
		Balance: int64(data.Amount),
	})

	if err != nil {
		return db.Transfer{}, err
	}
	if rowsAffected == 0 {
		return db.Transfer{}, domain.ErrAccountNotFound
	}
	if rowsAffected != 1 {
		return db.Transfer{}, fmt.Errorf("add balance affected %d rows, expected 1", rowsAffected)
	}

	if err = qtx.CreateEntry(ctx, db.CreateEntryParams{
		AccountID:  fromAccountID,
		Amount:     -int64(data.Amount),
		TransferID: tr.ID,
	}); err != nil {
		return db.Transfer{}, err
	}

	if err = qtx.CreateEntry(ctx, db.CreateEntryParams{
		AccountID:  toAccountID,
		Amount:     int64(data.Amount),
		TransferID: tr.ID,
	}); err != nil {
		return db.Transfer{}, err
	}

	payload, err := json.Marshal(struct {
		TransferID    string `json:"transfer_id"`
		FromAccountID string `json:"from_account_id"`
		ToAccountID   string `json:"to_account_id"`
		Amount        int64  `json:"amount"`
	}{
		TransferID:    tr.ID.String(),
		FromAccountID: data.FromAccountID,
		ToAccountID:   data.ToAccountID,
		Amount:        int64(data.Amount),
	})

	if err != nil {
		return db.Transfer{}, fmt.Errorf("marshal transfer outbox payload: %w", err)
	}

	if _, err := qtx.CreateOutboxEvent(ctx, db.CreateOutboxEventParams{
		EventType:   "transfer.created",
		Payload:     payload,
		PayloadType: "json",
	}); err != nil {
		return db.Transfer{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		return db.Transfer{}, err
	}

	return tr, nil
}

func (r *Repository) ReverseTransfer(ctx context.Context, transferID string, userID string) error {
	var userUUID pgtype.UUID
	if err := userUUID.Scan(userID); err != nil {
		return err
	}

	var transferUUID pgtype.UUID
	if err := transferUUID.Scan(transferID); err != nil {
		return err
	}

	tx, err := r.db.Begin(ctx)
	if err != nil {
		return err
	}

	defer tx.Rollback(ctx)

	qtx := r.queries.WithTx(tx)

	// Get the transfer
	transfer, err := qtx.GetTransferByID(ctx, transferUUID)
	if err != nil {
		return err
	}

	rowsAffected, err := qtx.DeductBalance(ctx, db.DeductBalanceParams{
		ID:      transfer.ToAccountID,
		Balance: transfer.Amount,
	})

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return domain.ErrAccountNotFound
	}

	rowsAffected, err = qtx.AddBalance(ctx, db.AddBalanceParams{
		ID:      transfer.FromAccountID,
		Balance: transfer.Amount,
	})

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return domain.ErrAccountNotFound
	}

	newTransfer, err := qtx.CreateTransfer(ctx, db.CreateTransferParams{
		CreatedBy:     userUUID,
		FromAccountID: transfer.ToAccountID,
		ToAccountID:   transfer.FromAccountID,
		Amount:        transfer.Amount,
	})

	if err != nil {
		return err
	}

	if err = qtx.CreateEntry(ctx, db.CreateEntryParams{
		AccountID:  transfer.ToAccountID,
		Amount:     -int64(transfer.Amount),
		TransferID: newTransfer.ID,
	}); err != nil {
		return err
	}

	if err = qtx.CreateEntry(ctx, db.CreateEntryParams{
		AccountID:  transfer.FromAccountID,
		Amount:     int64(transfer.Amount),
		TransferID: newTransfer.ID,
	}); err != nil {
		return err
	}

	rowsAffected, err = qtx.UpdateTransferReversedID(ctx, db.UpdateTransferReversedIDParams{
		ReversedTransferID: newTransfer.ID,
		ID:                 transfer.ID,
	})

	if err != nil {
		return err
	}

	if rowsAffected == 0 {
		return domain.ErrAccountNotFound
	}

	return tx.Commit(ctx)
}

func (r *Repository) ListAccountTransfers(ctx context.Context, userID string, accountID string) ([]db.GetAccountTransfersRow, error) {
	var accountUUID pgtype.UUID
	err := accountUUID.Scan(accountID)
	if err != nil {
		return nil, domain.ErrInvalidUUID
	}

	var userUUID pgtype.UUID
	err = userUUID.Scan(userID)
	if err != nil {
		return nil, domain.ErrInvalidUUID
	}

	transfers, err := r.queries.GetAccountTransfers(ctx, accountUUID)
	if err != nil {
		return nil, err
	}

	return transfers, nil
}

func (r *Repository) IsAccountOwner(
	ctx context.Context,
	// data entity.Transfer,
	accountId string,
	userID string,
) (db.Account, error) {

	var userUUID pgtype.UUID
	err := userUUID.Scan(userID)
	if err != nil {
		return db.Account{}, domain.ErrInvalidUUID
	}

	var accountUUID pgtype.UUID
	err = accountUUID.Scan(accountId)
	if err != nil {
		return db.Account{}, domain.ErrInvalidUUID
	}

	account, err := r.queries.GetAccountByID(ctx, accountUUID)
	// account, err := r.queries.GetAccountByUserIDAndAccountName(ctx, db.GetAccountByUserIDAndAccountNameParams{
	// 	OwnerID:     userUUID,
	// 	AccountName: "",
	// })

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return db.Account{}, domain.ErrAccountNotFound
		}
		return db.Account{}, err
	}

	if account.OwnerID != userUUID {
		return db.Account{}, domain.ErrAccountNotFound
	}

	return account, nil
}

func (r *Repository) GetTransferByIdempotencyKey(
	ctx context.Context,
	userID string,
	idempotencyKey string,
) (*db.Transfer, error) {
	var key pgtype.Text
	if err := key.Scan(idempotencyKey); err != nil {
		return nil, domain.ErrInvalidIdempotencyKey
	}

	var userUUID pgtype.UUID
	if err := userUUID.Scan(userID); err != nil {
		return nil, domain.ErrInvalidUUID
	}

	transfer, err := r.queries.GetTransferByIdempotencyKey(
		ctx,
		db.GetTransferByIdempotencyKeyParams{
			CreatedBy:      userUUID,
			IdempotencyKey: key,
		},
	)

	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}

	if err != nil {
		return nil, err
	}

	return &transfer, nil
}

func (r *Repository) GetAccountByName(ctx context.Context, accountName string) (db.Account, error) {
	account, err := r.queries.GetAccountByName(ctx, accountName)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return db.Account{}, domain.ErrAccountNotFound
		}
		return db.Account{}, err
	}

	return account, nil
}

func (r *Repository) GetAccountByOwnerIDAndAccountName(
	ctx context.Context,
	accountName string,
	ownerID string,
) (db.Account, error) {

	var ownerUUID pgtype.UUID
	if err := ownerUUID.Scan(ownerID); err != nil {
		return db.Account{}, domain.ErrInvalidUUID
	}

	account, err := r.queries.GetAccountByOwnerIDAndAccountName(ctx, db.GetAccountByOwnerIDAndAccountNameParams{
		AccountName: accountName,
		OwnerID:     ownerUUID,
	})

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return db.Account{}, domain.ErrAccountNotFound
		}
		return db.Account{}, err
	}

	return account, nil
}
