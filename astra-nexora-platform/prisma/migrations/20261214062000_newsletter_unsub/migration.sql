ALTER TABLE "NewsletterSubscriber" ADD COLUMN "unsubToken" TEXT, ADD COLUMN "unsubscribedAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "NewsletterSubscriber_unsubToken_key" ON "NewsletterSubscriber"("unsubToken");
