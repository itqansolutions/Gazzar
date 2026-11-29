-- Additive only: optional public photo for a coach (stored as a data URL, shown on the public coaches section).
ALTER TABLE "public_coach_profiles" ADD COLUMN "photoData" TEXT;
ALTER TABLE "public_coach_profiles" ADD COLUMN "photoUpdatedAt" TIMESTAMP(3);
