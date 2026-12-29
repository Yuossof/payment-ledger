-- +goose Up
ALTER TABLE transfers
ADD COLUMN user_id UUID REFERENCES users (id) ON DELETE RESTRICT;

UPDATE transfers
SET user_id = accounts.owner_id
FROM accounts
WHERE transfers.from_account_id = accounts.id;

ALTER TABLE transfers
ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE transfers
ADD COLUMN request_hash TEXT;

CREATE UNIQUE INDEX transfers_user_id_idempotency_key_idx
    ON transfers(user_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL;

-- +goose Down
DROP INDEX transfers_user_id_idempotency_key_idx;
ALTER TABLE transfers DROP COLUMN request_hash;
ALTER TABLE transfers DROP COLUMN user_id;
