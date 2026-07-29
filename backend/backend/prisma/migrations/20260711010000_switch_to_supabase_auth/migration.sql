-- This migration moves auth from local password/OTP to Supabase Auth.
-- Assumes the previous "add_email_verification_google_auth" migration was
-- NOT applied to your database. If you already ran it, drop those columns
-- first (google_id, is_verified, otp_hash, otp_expires_at) before running this.

-- Step 1: Add supabase_id as nullable first (existing rows have no value yet)
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "supabase_id" TEXT;

-- Step 2: Drop password_hash — Supabase Auth owns credentials now
ALTER TABLE "User" DROP COLUMN IF EXISTS "password_hash";

-- Step 3: Remove any leftover columns from the earlier custom-auth attempt, if present
ALTER TABLE "User" DROP COLUMN IF EXISTS "google_id";
ALTER TABLE "User" DROP COLUMN IF EXISTS "is_verified";
ALTER TABLE "User" DROP COLUMN IF EXISTS "otp_hash";
ALTER TABLE "User" DROP COLUMN IF EXISTS "otp_expires_at";

-- Step 4: IMPORTANT — before making supabase_id NOT NULL + UNIQUE, you must
-- backfill it for any existing rows (match by email to your Supabase
-- auth.users table), otherwise this step will fail if rows already exist.
-- If your "User" table is currently empty (fresh dev DB), skip straight to:
ALTER TABLE "User" ALTER COLUMN "supabase_id" SET NOT NULL;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'User_supabase_id_key'
  ) THEN
    ALTER TABLE "User" ADD CONSTRAINT "User_supabase_id_key" UNIQUE ("supabase_id");
  END IF;
END $$;
