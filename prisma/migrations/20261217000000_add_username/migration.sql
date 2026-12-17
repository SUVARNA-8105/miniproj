-- Add a unique username for username-or-email sign-in without dropping users.
ALTER TABLE "User" ADD COLUMN "username" TEXT;

-- Backfill existing accounts from the email local part, keeping collisions unique.
WITH base AS (
    SELECT
        "id",
        COALESCE(
            NULLIF(lower(regexp_replace(split_part("email", '@', 1), '[^a-zA-Z0-9._-]', '', 'g')), ''),
            'user'
        ) AS "base",
        row_number() OVER (
            PARTITION BY COALESCE(
                NULLIF(lower(regexp_replace(split_part("email", '@', 1), '[^a-zA-Z0-9._-]', '', 'g')), ''),
                'user'
            )
            ORDER BY "createdAt", "id"
        ) AS "rn"
    FROM "User"
)
UPDATE "User" u
SET "username" = CASE
    WHEN b."rn" = 1 THEN b."base"
    ELSE b."base" || '-' || lower(u."id")
END
FROM base b
WHERE u."id" = b."id";

ALTER TABLE "User" ALTER COLUMN "username" SET NOT NULL;

CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
