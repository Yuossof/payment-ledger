CREATE TABLE IF NOT EXISTS transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transfer_number BIGINT GENERATED ALWAYS AS IDENTITY UNIQUE,
    created_by UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    from_account_id UUID NOT NULL REFERENCES accounts (id) ON DELETE RESTRICT,
    to_account_id UUID NOT NULL REFERENCES accounts (id) ON DELETE RESTRICT,
    amount BIGINT NOT NULL CHECK (amount > 0),
    idempotency_key VARCHAR(255),
    request_hash TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'completed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reversed_transfer_id UUID REFERENCES transfers(id),
    reversed_at TIMESTAMPTZ
    CHECK (from_account_id != to_account_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS transfers_user_id_idempotency_key_idx
    ON transfers(user_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_transfers_from_account_id ON transfers(from_account_id);
CREATE INDEX IF NOT EXISTS idx_transfers_to_account_id ON transfers(to_account_id);