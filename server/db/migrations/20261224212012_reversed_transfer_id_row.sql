-- +goose Up
ALTER TABLE transfers ADD COLUMN reversed_transfer_id UUID REFERENCES transfers(id);

CREATE UNIQUE INDEX transfers_reversed_transfer_id_idx
ON transfers (reversed_transfer_id)
WHERE reversed_transfer_id IS NOT NULL;

-- +goose Down
SELECT 'down SQL query';
