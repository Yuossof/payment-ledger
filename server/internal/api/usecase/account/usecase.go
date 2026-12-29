package account

import (
	"context"

	"github.com/Yuossof/internal/api/repository/account"
	"github.com/Yuossof/internal/db"
)

type Usecase struct {
	accountRepo *account.Repository
}

func NewUsecase(accountReposirtory *account.Repository) *Usecase {
	return &Usecase{
		accountRepo: accountReposirtory,
	}
}

func (uc *Usecase) CreateAccount(ctx context.Context, userId string, accountName string, currency string) (db.Account, error) {
	account, err := uc.accountRepo.CreateAccount(ctx, userId, accountName, currency)
	if err != nil {
		return db.Account{}, err
	}

	return account, nil
}

func (uc *Usecase) ListUserAccounts(ctx context.Context, userId string) ([]db.Account, error) {
	accounts, err := uc.accountRepo.GetAccountsByOwnerID(ctx, userId)
	if err != nil {
		return nil, err
	}

	return accounts, nil
}
