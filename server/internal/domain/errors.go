package domain

import "errors"

var (
	ErrInvalidUUID              = errors.New("invalid UUID")
	ErrInternal                 = errors.New("internal server error")
	ErrNoAccountsFound          = errors.New("no accounts found")
	ErrInvalidIdempotencyKey    = errors.New("idempotency key is required and must be at most 255 characters")
	ErrIdempotencyConflict      = errors.New("idempotency key was already used for a different request")
	ErrAccountAlreadyExists     = errors.New("an account with this currency already exists")
	ErrAccountNameAlreadyExists = errors.New("account name is already taken")
	ErrAccountNotFound          = errors.New("account not found")
	ErrInsufficientBalance      = errors.New("account balance is insufficient.")
	ErrUsernameAlreadyExists    = errors.New("username already exists")
	ErrInvalidAmount            = errors.New("invalid amount")
)
