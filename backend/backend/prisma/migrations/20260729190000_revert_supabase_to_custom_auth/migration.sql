-- Reverts the earlier "switch_to_supabase_auth" migration.
-- We're back to custom email/password auth (bcrypt + JWT), so the DB needs
-- password_hash back and no longer needs supabase_id.

-- Step 1: Drop the supabase_id unique constraint, if it exists
ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "User_supabase_id_key";

-- Step 2: Drop supabase_id itself
ALTER TABLE "User" DROP COLUMN IF EXISTS "supabase_id";

-- Step 3: Add password_hash back as nullable first (any existing rows —
-- e.g. accounts created while Supabase auth was live — have no password on
-- record and won't have one to backfill).
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "password_hash" TEXT;

-- Step 4: Backfill any NULLs with an empty placeholder. This does NOT let
-- anyone log in with a blank password — bcrypt.compare() will never match
-- an empty hash against any real password, so these accounts simply can't
-- log in until the user re-registers or you issue them a password reset.
UPDATE "User" SET "password_hash" = '' WHERE "password_hash" IS NULL;

-- Step 5: Make it required again, matching schema.prisma
ALTER TABLE "User" ALTER COLUMN "password_hash" SET NOT NULL;