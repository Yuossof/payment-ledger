package account

import (
	"context"
	"errors"
	"fmt"

	"github.com/Yuossof/internal/db"
	"github.com/Yuossof/internal/domain"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
)

type Repository struct {
	queries *db.Queries
}

func NewRepository(queries *db.Queries) *Repository {
	return &Repository{
		queries: queries,
	}
}

func (r *Repository) CreateAccount(ctx context.Context, userId string, accountName string, currency string) (db.Account, error) {
	var ownerID pgtype.UUID
	if err := ownerID.Scan(userId); err != nil {
		return db.Account{}, err
	}

	rows, err := r.queries.CreateAccount(ctx, db.CreateAccountParams{
		AccountName: accountName,
		OwnerID:     ownerID,
		Currency:    currency,
	})

	if err != nil {
		var pgErr *pgconn.PgError

		if errors.As(err, &pgErr) {
			if pgErr.Code == "23505" {
				switch pgErr.ConstraintName {
				case "accounts_account_name_key":
					return db.Account{}, domain.ErrAccountNameAlreadyExists
				case "accounts_owner_id_currency_key":
					return db.Account{}, domain.ErrAccountAlreadyExists
				}
			}
		}

		return db.Account{}, err
	}

	return rows, nil
}

func (r *Repository) GetAccountsByOwnerID(ctx context.Context, userId string) ([]db.Account, error) {
	var userID pgtype.UUID
	if err := userID.Scan(userId); err != nil {
		return nil, err
	}

	rows, err := r.queries.GetAccountsByOwnerID(ctx, userID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, domain.ErrAccountNotFound
		}
		return nil, fmt.Errorf("db error: %w", err)
	}
	if len(rows) == 0 {
		return []db.Account{}, nil
	}

	return rows, nil
}
