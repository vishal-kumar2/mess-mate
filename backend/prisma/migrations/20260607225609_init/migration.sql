/*
  Warnings:

  - You are about to drop the column `secretary_id` on the `Hostel` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Hostel" DROP CONSTRAINT "Hostel_secretary_id_fkey";

-- AlterTable
ALTER TABLE "Hostel" DROP COLUMN "secretary_id";

-- CreateTable
CREATE TABLE "HostelSecretary" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "hostel_id" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HostelSecretary_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HostelSecretary_user_id_hostel_id_key" ON "HostelSecretary"("user_id", "hostel_id");

-- AddForeignKey
ALTER TABLE "HostelSecretary" ADD CONSTRAINT "HostelSecretary_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HostelSecretary" ADD CONSTRAINT "HostelSecretary_hostel_id_fkey" FOREIGN KEY ("hostel_id") REFERENCES "Hostel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
