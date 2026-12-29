package transfer

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"strings"
	"unicode/utf8"

	"github.com/Yuossof/internal/api/repository/transfer"
	"github.com/Yuossof/internal/db"
	"github.com/Yuossof/internal/domain"
	"github.com/Yuossof/internal/domain/entity"
)

type Usecase struct {
	transferRepo *transfer.Repository
}

func NewUsecase(transferRepo *transfer.Repository) *Usecase {
	return &Usecase{
		transferRepo: transferRepo,
	}
}
func (uc *Usecase) CreateTransfer(
	ctx context.Context,
	data entity.Transfer,
	userID string,
	idempotencyKey string,
) (db.Transfer, error) {
	if strings.TrimSpace(idempotencyKey) == "" || utf8.RuneCountInString(idempotencyKey) > 255 {
		return db.Transfer{}, domain.ErrInvalidIdempotencyKey
	}

	if data.Amount <= 0 {
		return db.Transfer{}, domain.ErrInvalidAmount
	}

	senderAccount, err := uc.transferRepo.GetAccountByOwnerIDAndAccountName(
		ctx,
		data.SenderAccountName,
		userID,
	)

	if err != nil {
		return db.Transfer{}, err
	}

	receiverAccount, err := uc.transferRepo.GetAccountByName(ctx, data.ReceiverAccountName)

	if err != nil {
		return db.Transfer{}, err
	}

	data.FromAccountID = senderAccount.ID.String()
	data.ToAccountID = receiverAccount.ID.String()

	requestHash := generateRequestHash(data)

	return uc.transferRepo.CreateTransfer(
		ctx,
		data,
		userID,
		idempotencyKey,
		requestHash,
	)
}

func generateRequestHash(data entity.Transfer) string {
	payload := fmt.Sprintf("%q\n%q\n%d", data.FromAccountID, data.ToAccountID, data.Amount)
	hash := sha256.Sum256([]byte(payload))
	return hex.EncodeToString(hash[:])
}

func (uc *Usecase) ListAccountTransfers(ctx context.Context, userId string, accountID string) ([]db.GetAccountTransfersRow, error) {
	_, err := uc.transferRepo.IsAccountOwner(ctx, accountID, userId)
	if err != nil {
		return nil, err
	}

	transfers, err := uc.transferRepo.ListAccountTransfers(ctx, userId, accountID)
	if err != nil {
		return nil, err
	}

	return transfers, nil
}
