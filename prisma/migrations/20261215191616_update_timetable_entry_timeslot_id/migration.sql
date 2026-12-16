/*
  Warnings:

  - You are about to drop the column `endTime` on the `TimeTableEntry` table. All the data in the column will be lost.
  - You are about to drop the column `startTime` on the `TimeTableEntry` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `TimeTableEntry` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[timetableId,dayOfTheWeek,timeSlotId]` on the table `TimeTableEntry` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[schoolId]` on the table `TimeTableTemplate` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `timeSlotId` to the `TimeTableEntry` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TimeTableEntry" DROP COLUMN "endTime",
DROP COLUMN "startTime",
DROP COLUMN "type",
ADD COLUMN     "timeSlotId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "TimeTableEntry_timetableId_dayOfTheWeek_timeSlotId_key" ON "TimeTableEntry"("timetableId", "dayOfTheWeek", "timeSlotId");

-- CreateIndex
CREATE UNIQUE INDEX "TimeTableTemplate_schoolId_key" ON "TimeTableTemplate"("schoolId");

-- AddForeignKey
ALTER TABLE "TimeTableEntry" ADD CONSTRAINT "TimeTableEntry_timeSlotId_fkey" FOREIGN KEY ("timeSlotId") REFERENCES "TimeTableSlot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
