-- Step 1: Drop old unique constraint on MealAttendance
ALTER TABLE "MealAttendance" DROP CONSTRAINT IF EXISTS "MealAttendance_user_id_menu_id_key";

-- Step 2: Add date column (default today for existing records)
ALTER TABLE "MealAttendance" ADD COLUMN IF NOT EXISTS "date" TIMESTAMP(3);
UPDATE "MealAttendance" SET "date" = date_trunc('day', "created_at") WHERE "date" IS NULL;
ALTER TABLE "MealAttendance" ALTER COLUMN "date" SET NOT NULL;

-- Step 3: Add new unique constraint including date
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'MealAttendance_user_id_menu_id_date_key'
  ) THEN
    ALTER TABLE "MealAttendance" ADD CONSTRAINT "MealAttendance_user_id_menu_id_date_key" 
      UNIQUE ("user_id", "menu_id", "date");
  END IF;
END $$;
