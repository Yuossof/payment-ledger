package handler

import (
	"github.com/Yuossof/internal/api/http/handlers/account"
	"github.com/Yuossof/internal/api/http/handlers/auth"
	"github.com/Yuossof/internal/api/http/handlers/transfer"
	"github.com/Yuossof/internal/api/http/handlers/user"
)

type Handlers struct {
	Auth     *auth.Handler
	Account  *account.Handler
	Transfer *transfer.Handler
	User     *user.Handler
	// Concert     *concert.Handler
	// Healthcheck *healthcheck.Handler
}
