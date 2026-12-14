CREATE TABLE "Agreement" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "refType" TEXT,
    "refId" TEXT,
    "signedName" TEXT NOT NULL,
    "signedIp" TEXT,
    "termsVersion" TEXT NOT NULL,
    "pdfKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Agreement_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Agreement_userId_audience_idx" ON "Agreement"("userId", "audience");
CREATE INDEX "Agreement_refType_refId_idx" ON "Agreement"("refType", "refId");
