-- CreateTable
CREATE TABLE "SpecialDinner" (
    "id" SERIAL NOT NULL,
    "hostel_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "event_date" TIMESTAMP(3) NOT NULL,
    "menu_items" TEXT NOT NULL,
    "created_by" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpecialDinner_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SpecialDinner" ADD CONSTRAINT "SpecialDinner_hostel_id_fkey" FOREIGN KEY ("hostel_id") REFERENCES "Hostel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpecialDinner" ADD CONSTRAINT "SpecialDinner_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
