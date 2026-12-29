-- +goose Up
ALTER TABLE transfers
ADD COLUMN transfer_number BIGINT GENERATED ALWAYS AS IDENTITY;

ALTER TABLE transfers
ADD CONSTRAINT transfers_transfer_number_key UNIQUE (transfer_number);

-- +goose Down
ALTER TABLE transfers
DROP CONSTRAINT transfers_transfer_number_key;

ALTER TABLE transfers
DROP COLUMN transfer_number;
