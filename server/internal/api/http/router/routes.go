package router

import (
	handler "github.com/Yuossof/internal/api/http/handlers"
	"github.com/Yuossof/internal/api/http/middlewares"
	"github.com/go-chi/chi/v5"
)

func registerRoutes(
	r chi.Router,
	handlers *handler.Handlers,
	middlewares *middlewares.Middlewares,
) {
	r.Route("/api/v1", func(r chi.Router) {

		// r.Get("/health", handlers.Healthcheck.Check)

		r.Route("/auth", func(r chi.Router) {
			r.Post("/register", handlers.Auth.Register)
			r.Post("/login", handlers.Auth.Login)
			r.Post("/refresh", handlers.Auth.Refresh)
		})

		r.Route("/profile", func(r chi.Router) {
			r.Use(middlewares.Authenticate)
			r.Get("/", handlers.User.GetProfile)
		})

		r.Route("/accounts", func(r chi.Router) {
			r.Use(middlewares.Authenticate)
			r.Post("/", handlers.Account.CreateAccount)
			r.Get("/user", handlers.Account.ListUserAccounts)
		})

		r.Route("/transfers", func(r chi.Router) {
			r.Use(middlewares.Authenticate)
			r.Post("/", handlers.Transfer.CreateTransfer)
			r.Get("/account/{id}", handlers.Transfer.ListAccountTransfers)
		})
	})
}
