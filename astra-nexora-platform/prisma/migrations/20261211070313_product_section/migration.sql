-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "categoryName" TEXT,
ADD COLUMN     "link" TEXT,
ADD COLUMN     "section" TEXT NOT NULL DEFAULT 'marketplace';
