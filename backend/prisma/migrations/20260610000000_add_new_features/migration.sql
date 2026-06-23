-- CreateTable: EmergencyContact
CREATE TABLE IF NOT EXISTS "EmergencyContact" (
    "id" SERIAL NOT NULL,
    "hostel_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "created_by" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EmergencyContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable: Complaint
CREATE TABLE IF NOT EXISTS "Complaint" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "hostel_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'OTHER',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "admin_note" TEXT,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Complaint_pkey" PRIMARY KEY ("id")
);

-- Add unique constraint to MealAttendance if not exists
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'MealAttendance_user_id_menu_id_key'
  ) THEN
    ALTER TABLE "MealAttendance" ADD CONSTRAINT "MealAttendance_user_id_menu_id_key" UNIQUE ("user_id", "menu_id");
  END IF;
END $$;

-- AddForeignKey: EmergencyContact
ALTER TABLE "EmergencyContact" ADD CONSTRAINT "EmergencyContact_hostel_id_fkey"
  FOREIGN KEY ("hostel_id") REFERENCES "Hostel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "EmergencyContact" ADD CONSTRAINT "EmergencyContact_created_by_fkey"
  FOREIGN KEY ("created_by") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey: Complaint
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_hostel_id_fkey"
  FOREIGN KEY ("hostel_id") REFERENCES "Hostel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
