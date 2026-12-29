package user

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/Yuossof/internal/api/http/middlewares"
	"github.com/Yuossof/internal/api/http/response"
	"github.com/Yuossof/internal/api/repository"
	"github.com/Yuossof/internal/api/usecase/auth"
	"github.com/google/uuid"
)

type Handler struct {
	usecase *auth.Usecase
}

func NewHandler(usecase *auth.Usecase) *Handler {
	return &Handler{usecase: usecase}
}

func (h *Handler) GetProfile(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value(middlewares.UserIDKey).(uuid.UUID)
	if !ok {
		response.Fail(w, http.StatusUnauthorized, "unauthorized", "Authentication is required", nil)
		return
	}

	profile, err := h.usecase.GetProfile(r.Context(), userID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			response.Fail(w, http.StatusNotFound, "user_not_found", "User profile not found", nil)
			return
		}

		slog.ErrorContext(r.Context(), "get user profile failed", "error", err)
		response.Fail(w, http.StatusInternalServerError, "internal_error", "Unable to retrieve user profile", nil)
		return
	}

	response.Success(w, http.StatusOK, "User profile retrieved successfully", profile)
}
