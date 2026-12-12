-- AlterTable
ALTER TABLE "FreelancerProfile" ADD COLUMN     "accent" TEXT NOT NULL DEFAULT '#075BFF',
ADD COLUMN     "contactNote" TEXT,
ADD COLUMN     "coverKey" TEXT,
ADD COLUMN     "photoKey" TEXT,
ADD COLUMN     "sections" JSONB,
ADD COLUMN     "template" TEXT NOT NULL DEFAULT 'minimal';

-- AlterTable
ALTER TABLE "PortfolioItem" ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tags" TEXT[];
