-- +goose Up
ALTER TABLE accounts
ALTER COLUMN account_name DROP DEFAULT;

-- Keep the earliest account's chosen name and give duplicate accounts
-- deterministic, account-specific names before adding the unique constraint.
-- +goose StatementBegin
DO $$
DECLARE
    duplicate RECORD;
    candidate TEXT;
    suffix TEXT;
    attempt BIGINT;
BEGIN
    FOR duplicate IN
        SELECT id, account_name
        FROM (
            SELECT
                id,
                account_name,
                ROW_NUMBER() OVER (
                    PARTITION BY account_name
                    ORDER BY created_at, id
                ) AS name_position
            FROM accounts
        ) named_accounts
        WHERE name_position > 1
        ORDER BY account_name, id
    LOOP
        attempt := 0;
        LOOP
            suffix := duplicate.id::text;
            IF attempt > 0 THEN
                suffix := suffix || '-' || attempt::text;
            END IF;
            IF LENGTH(suffix) >= 50 THEN
                RAISE EXCEPTION 'could not generate a unique account name for account %', duplicate.id;
            END IF;

            candidate := LEFT(duplicate.account_name, 50 - LENGTH(suffix) - 1)
                || '-' || suffix;
            EXIT WHEN NOT EXISTS (
                SELECT 1
                FROM accounts
                WHERE account_name = candidate
                  AND id <> duplicate.id
            );
            attempt := attempt + 1;
        END LOOP;

        UPDATE accounts
        SET account_name = candidate
        WHERE id = duplicate.id;
    END LOOP;
END $$;
-- +goose StatementEnd

ALTER TABLE accounts
ADD CONSTRAINT accounts_account_name_key UNIQUE (account_name);

-- +goose Down
ALTER TABLE accounts
DROP CONSTRAINT accounts_account_name_key;

ALTER TABLE accounts
ALTER COLUMN account_name SET DEFAULT 'unknown';
