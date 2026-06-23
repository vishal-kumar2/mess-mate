/*
  Warnings:

  - The `role` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[name]` on the table `Hostel` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id,menu_id]` on the table `LikesDislike` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id,menu_id]` on the table `Rating` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'SECRETARY', 'ADMIN');

-- DropIndex
DROP INDEX "HostelSecretary_user_id_hostel_id_key";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "role",
ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'STUDENT';

-- CreateIndex
CREATE UNIQUE INDEX "Hostel_name_key" ON "Hostel"("name");

-- CreateIndex
CREATE INDEX "HostelSecretary_user_id_idx" ON "HostelSecretary"("user_id");

-- CreateIndex
CREATE INDEX "HostelSecretary_hostel_id_idx" ON "HostelSecretary"("hostel_id");

-- CreateIndex
CREATE UNIQUE INDEX "LikesDislike_user_id_menu_id_key" ON "LikesDislike"("user_id", "menu_id");

-- CreateIndex
CREATE UNIQUE INDEX "Rating_user_id_menu_id_key" ON "Rating"("user_id", "menu_id");
