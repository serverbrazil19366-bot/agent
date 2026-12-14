-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ServiceOrderStatus" ADD VALUE 'ACCEPTED';
ALTER TYPE "ServiceOrderStatus" ADD VALUE 'REVISION';
ALTER TYPE "ServiceOrderStatus" ADD VALUE 'REFUNDED';

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "agreedAt" TIMESTAMP(3),
ADD COLUMN     "agreedIp" TEXT,
ADD COLUMN     "signedName" TEXT,
ADD COLUMN     "termsVersion" TEXT;

-- AlterTable
ALTER TABLE "ServiceOrder" ADD COLUMN     "acceptedAt" TIMESTAMP(3),
ADD COLUMN     "agreedAt" TIMESTAMP(3),
ADD COLUMN     "agreedIp" TEXT,
ADD COLUMN     "refundNote" TEXT,
ADD COLUMN     "refundedAt" TIMESTAMP(3),
ADD COLUMN     "revisionCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "revisionNote" TEXT,
ADD COLUMN     "signedName" TEXT,
ADD COLUMN     "termsVersion" TEXT;
