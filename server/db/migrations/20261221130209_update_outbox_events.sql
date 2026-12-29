-- +goose Up
ALTER TABLE outbox_events
ADD COLUMN payload_type TEXT;

-- +goose Down
SELECT 'down SQL query';
