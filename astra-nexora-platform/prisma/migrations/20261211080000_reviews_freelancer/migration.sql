ALTER TABLE "Review" ADD COLUMN "freelancerId" TEXT, ADD COLUMN "projectId" TEXT;
CREATE UNIQUE INDEX "Review_projectId_userId_key" ON "Review"("projectId", "userId");
CREATE INDEX "Review_freelancerId_approved_idx" ON "Review"("freelancerId", "approved");
