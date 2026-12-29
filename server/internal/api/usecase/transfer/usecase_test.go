package transfer

import (
	"context"
	"strings"
	"testing"

	"github.com/Yuossof/internal/domain"
	"github.com/Yuossof/internal/domain/entity"
)

func TestCreateTransferRejectsInvalidIdempotencyKey(t *testing.T) {
	usecase := NewUsecase(nil)
	data := entity.Transfer{
		FromAccountID: "719c5c1c-be33-4b3b-aa9d-4a5840385aff",
		ToAccountID:   "7c55e88f-5785-42ed-a26c-2a55778ef7e0",
		Amount:        1,
	}

	for _, key := range []string{"", "   ", strings.Repeat("a", 256)} {
		_, err := usecase.CreateTransfer(context.Background(), data, "user-id", key)
		if err != domain.ErrInvalidIdempotencyKey {
			t.Errorf("CreateTransfer key length %d error = %v, want %v", len(key), err, domain.ErrInvalidIdempotencyKey)
		}
	}
}

func TestGenerateRequestHash(t *testing.T) {
	base := entity.Transfer{
		FromAccountID: "719c5c1c-be33-4b3b-aa9d-4a5840385aff",
		ToAccountID:   "7c55e88f-5785-42ed-a26c-2a55778ef7e0",
		Amount:        10,
	}

	if generateRequestHash(base) != generateRequestHash(base) {
		t.Fatal("same transfer produced different request hashes")
	}

	changed := base
	changed.Amount++
	if generateRequestHash(base) == generateRequestHash(changed) {
		t.Fatal("different transfer produced the same request hash")
	}
}
