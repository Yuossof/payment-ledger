-- +goose Up
ALTER TABLE transfers
RENAME COLUMN user_id TO created_by;

-- +goose Down
SELECT 'down SQL query';
