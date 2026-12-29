package account

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/Yuossof/internal/api/http/middlewares"
	accountRepo "github.com/Yuossof/internal/api/repository/account"
	accountUsecase "github.com/Yuossof/internal/api/usecase/account"
	"github.com/Yuossof/internal/db"
	"github.com/Yuossof/internal/validation"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

func TestCreateAccountGlobalNameUniqueness(t *testing.T) {
	databaseURL := os.Getenv("TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("TEST_DATABASE_URL is not set")
	}

	ctx := context.Background()
	adminPool, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		t.Fatalf("connect to test database: %v", err)
	}
	t.Cleanup(func() { adminPool.Close() })

	schemaName := "account_test_" + strings.ReplaceAll(uuid.NewString(), "-", "")
	if _, err := adminPool.Exec(ctx, "CREATE SCHEMA "+schemaName); err != nil {
		t.Fatalf("create isolated test schema: %v", err)
	}
	t.Cleanup(func() {
		if _, err := adminPool.Exec(ctx, "DROP SCHEMA "+schemaName+" CASCADE"); err != nil {
			t.Errorf("drop isolated test schema: %v", err)
		}
	})

	poolConfig, err := pgxpool.ParseConfig(databaseURL)
	if err != nil {
		t.Fatalf("parse test database URL: %v", err)
	}
	poolConfig.ConnConfig.RuntimeParams["search_path"] = schemaName
	testPool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		t.Fatalf("connect to isolated test schema: %v", err)
	}
	t.Cleanup(func() { testPool.Close() })

	if _, err := testPool.Exec(ctx, "CREATE TABLE users (id UUID PRIMARY KEY)"); err != nil {
		t.Fatalf("create users test table: %v", err)
	}
	_, err = testPool.Exec(ctx, `
		CREATE TABLE accounts (
			id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
			account_name VARCHAR(50) NOT NULL,
			owner_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
			currency VARCHAR(10) NOT NULL DEFAULT 'USD',
			balance BIGINT NOT NULL DEFAULT 0 CHECK (balance >= 0),
			created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
			CONSTRAINT accounts_account_name_key UNIQUE (account_name),
			CONSTRAINT accounts_owner_id_currency_key UNIQUE (owner_id, currency)
		)
	`)
	if err != nil {
		t.Fatalf("create test tables: %v", err)
	}

	userOne, userTwo := uuid.New(), uuid.New()
	for _, userID := range []uuid.UUID{userOne, userTwo} {
		if _, err := testPool.Exec(ctx, "INSERT INTO users (id) VALUES ($1)", userID); err != nil {
			t.Fatalf("insert test user: %v", err)
		}
	}

	handler := NewHandler(
		accountUsecase.NewUsecase(accountRepo.NewRepository(db.New(testPool))),
		validation.New(),
	)

	assertCreated := func(userID uuid.UUID, name, currency string) {
		t.Helper()
		recorder := postCreateAccount(t, handler, userID, name, currency)
		if recorder.Code != http.StatusCreated {
			t.Fatalf("create account %q returned status %d, want %d: %s", name, recorder.Code, http.StatusCreated, recorder.Body.String())
		}
	}
	assertDuplicateName := func(userID uuid.UUID, name, currency string) {
		t.Helper()
		recorder := postCreateAccount(t, handler, userID, name, currency)
		if recorder.Code != http.StatusConflict {
			t.Fatalf("duplicate account name returned status %d, want %d: %s", recorder.Code, http.StatusConflict, recorder.Body.String())
		}

		var body struct {
			Error struct {
				Code    string `json:"code"`
				Message string `json:"message"`
			} `json:"error"`
		}
		if err := json.Unmarshal(recorder.Body.Bytes(), &body); err != nil {
			t.Fatalf("decode conflict response: %v", err)
		}
		if body.Error.Code != "ACCOUNT_NAME_ALREADY_EXISTS" ||
			body.Error.Message != "account name is already taken" {
			t.Fatalf("conflict error = (%q, %q), want account-name conflict", body.Error.Code, body.Error.Message)
		}
	}

	assertCreated(userOne, "primary", "USD")
	assertDuplicateName(userTwo, "primary", "EUR")
	assertDuplicateName(userOne, "primary", "GBP")
	assertCreated(userTwo, "savings", "GBP")

	var duplicateNameCount, totalAccounts int
	if err := testPool.QueryRow(ctx, "SELECT COUNT(*) FROM accounts WHERE account_name = 'primary'").Scan(&duplicateNameCount); err != nil {
		t.Fatalf("count existing account name: %v", err)
	}
	if err := testPool.QueryRow(ctx, "SELECT COUNT(*) FROM accounts").Scan(&totalAccounts); err != nil {
		t.Fatalf("count accounts: %v", err)
	}
	if duplicateNameCount != 1 || totalAccounts != 2 {
		t.Fatalf("account counts after rejected duplicates = (name: %d, total: %d), want (1, 2)", duplicateNameCount, totalAccounts)
	}
}

func postCreateAccount(t *testing.T, handler *Handler, userID uuid.UUID, accountName, currency string) *httptest.ResponseRecorder {
	t.Helper()
	body, err := json.Marshal(AccountReq{AccountName: accountName, Currency: currency})
	if err != nil {
		t.Fatalf("encode create-account request: %v", err)
	}
	request := httptest.NewRequest(http.MethodPost, "/accounts/", strings.NewReader(string(body)))
	request = request.WithContext(context.WithValue(request.Context(), middlewares.UserIDKey, userID))
	recorder := httptest.NewRecorder()
	handler.CreateAccount(recorder, request)
	return recorder
}
