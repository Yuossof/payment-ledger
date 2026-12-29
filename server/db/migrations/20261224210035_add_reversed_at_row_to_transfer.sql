-- +goose Up
ALTER TABLE transfers ADD COLUMN reversed_at TIMESTAMPTZ;

-- +goose Down
ALTER TABLE transfers DROP COLUMN reversed_at;

