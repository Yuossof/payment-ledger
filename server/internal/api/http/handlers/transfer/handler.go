package transfer

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/Yuossof/internal/api/http/middlewares"
	"github.com/Yuossof/internal/api/http/request"
	"github.com/Yuossof/internal/api/http/response"
	"github.com/Yuossof/internal/api/usecase/transfer"
	"github.com/Yuossof/internal/domain"
	"github.com/Yuossof/internal/domain/entity"
	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type Handler struct {
	usecase *transfer.Usecase
}

func NewHandler(usecase *transfer.Usecase) *Handler {
	return &Handler{
		usecase: usecase,
	}
}

func (h *Handler) CreateTransfer(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value(middlewares.UserIDKey).(uuid.UUID)
	if !ok {
		response.Fail(
			w,
			http.StatusUnauthorized,
			"UNAUTHORIZED",
			"Unauthorized",
			nil,
		)
		return
	}

	idempotencyKey := r.Header.Get("Idempotency-Key")

	var req TransferReq
	if err := request.DecodeJSON(w, r, &req); err != nil {
		response.Fail(w, http.StatusBadRequest, "invalid_request", "Invalid request body", nil)
		return
	}

	transfer, err := h.usecase.CreateTransfer(r.Context(), entity.Transfer{
		SenderAccountName:   req.SenderAccountName,
		Amount:              req.Amount,
		ReceiverAccountName: req.ReceiverAccountName,
	}, userID.String(), idempotencyKey)

	if err != nil {
		slog.ErrorContext(r.Context(), "create transfer failed", "error", err)
		switch {
		case errors.Is(err, domain.ErrInsufficientBalance):
			response.Fail(w, http.StatusUnprocessableEntity, "insufficient_balance", err.Error(), nil)
		case errors.Is(err, domain.ErrAccountNotFound):
			response.Fail(w, http.StatusNotFound, "account_not_found", err.Error(), nil)
		case errors.Is(err, domain.ErrInvalidAmount):
			response.Fail(
				w,
				http.StatusBadRequest,
				"invalid_amount",
				err.Error(),
				nil,
			)
		case errors.Is(err, domain.ErrInvalidIdempotencyKey):
			response.Fail(w, http.StatusBadRequest, "invalid_idempotency_key", err.Error(), nil)
		case errors.Is(err, domain.ErrIdempotencyConflict):
			response.Fail(w, http.StatusConflict, "idempotency_conflict", err.Error(), nil)
		default:
			response.Fail(w, http.StatusInternalServerError, "internal_error", "something went wrong", nil)
		}
		return
	}

	response.JSON(w, http.StatusCreated, response.Response{
		Success: true,
		Message: "transfer successed",
		Data:    transfer,
	})
}

func (h *Handler) ListAccountTransfers(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value(middlewares.UserIDKey).(uuid.UUID)
	if !ok {
		response.Fail(
			w,
			http.StatusUnauthorized,
			"UNAUTHORIZED",
			"Unauthorized",
			nil,
		)
		return
	}

	accountID := chi.URLParam(r, "id")

	if accountID == "" {
		response.Fail(
			w,
			http.StatusBadRequest,
			"INVALID_ACCOUNT_ID",
			"Account ID is required",
			nil,
		)
		return
	}

	transfers, err := h.usecase.ListAccountTransfers(r.Context(), userID.String(), accountID)
	if err != nil {
		switch {
		case errors.Is(err, domain.ErrInvalidUUID):
			response.Fail(
				w,
				http.StatusBadRequest,
				"INVALID_USER_ID",
				"Invalid user ID",
				nil,
			)

		default:
			response.Fail(
				w,
				http.StatusInternalServerError,
				"INTERNAL_SERVER_ERROR",
				"Something went wrong",
				nil,
			)
		}
		return
	}

	response.Success(
		w,
		http.StatusOK,
		"Transfers retrieved successfully",
		transfers,
	)
}
