-- Additive only: offer display options (image, badge, button, template, popup, priority).
ALTER TABLE "public_offers" ADD COLUMN "badgeText" TEXT;
ALTER TABLE "public_offers" ADD COLUMN "ctaLabel" TEXT;
ALTER TABLE "public_offers" ADD COLUMN "ctaPrefill" TEXT;
ALTER TABLE "public_offers" ADD COLUMN "template" TEXT NOT NULL DEFAULT 'card';
ALTER TABLE "public_offers" ADD COLUMN "showPopup" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "public_offers" ADD COLUMN "priority" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "public_offers" ADD COLUMN "imageUpdatedAt" TIMESTAMP(3);
