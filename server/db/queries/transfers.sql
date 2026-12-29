-- name: CreateTransfer :one
INSERT INTO transfers (created_by, from_account_id, to_account_id, amount, idempotency_key, request_hash)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: GetAccountTransfers :many
SELECT 
    t.id,
    t.transfer_number,
    t.from_account_id,
    sender.account_name AS sender_name,
    t.to_account_id,
    receiver.account_name AS receiver_name,
    t.amount,
    sender.currency,
    t.status,
    t.created_at
FROM 
    transfers t
INNER JOIN accounts sender ON t.from_account_id = sender.id
INNER JOIN accounts receiver ON t.to_account_id = receiver.id
WHERE t.from_account_id = $1 OR t.to_account_id = $1
ORDER BY t.created_at DESC;

-- name: GetTransferByIdempotencyKey :one
SELECT * FROM transfers WHERE created_by = $1 AND idempotency_key = $2;

-- name: GetTransferByID :one
SELECT * FROM transfers WHERE id = $1;

-- name: UpdateTransferReversedID :execrows
UPDATE transfers SET reversed_transfer_id = $1 WHERE id = $2 AND reversed_transfer_id IS NULL;