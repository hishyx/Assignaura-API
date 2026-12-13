-- AlterTable
ALTER TABLE "School"
  RENAME COLUMN "logo" TO "logoUrl";

ALTER TABLE "School"
  RENAME COLUMN "banner" TO "bannerUrl";

ALTER TABLE "School"
  ADD COLUMN "logoPublicId" TEXT,
  ADD COLUMN "bannerPublicId" TEXT;
