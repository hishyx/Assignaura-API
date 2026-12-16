/*
  Warnings:

  - A unique constraint covering the columns `[ownerId]` on the table `AccountCenter` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "AccountCenter_ownerId_key" ON "AccountCenter"("ownerId");
