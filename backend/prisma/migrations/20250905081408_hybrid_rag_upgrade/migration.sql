/*
  Warnings:

  - Added the required column `keyInsights` to the `ArticleInsights` table without a default value. This is not possible if the table is not empty.
  - Added the required column `retrievalMethod` to the `QACache` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Article" ADD COLUMN     "searchVector" tsvector;

-- AlterTable
ALTER TABLE "ArticleChunk" ADD COLUMN     "textVector" tsvector;

-- AlterTable
ALTER TABLE "ArticleInsights" ADD COLUMN     "keyInsights" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "QACache" ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "retrievalMethod" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "InsightCache" (
    "id" TEXT NOT NULL,
    "queryType" TEXT NOT NULL,
    "queryParams" JSONB NOT NULL,
    "articleIds" TEXT[],
    "result" JSONB NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),

    CONSTRAINT "InsightCache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InsightCache_fingerprint_key" ON "InsightCache"("fingerprint");

-- CreateIndex
CREATE INDEX "InsightCache_queryType_fingerprint_idx" ON "InsightCache"("queryType", "fingerprint");

-- CreateIndex
CREATE INDEX "InsightCache_expiresAt_idx" ON "InsightCache"("expiresAt");

-- CreateIndex
CREATE INDEX "Article_searchVector_idx" ON "Article" USING GIN ("searchVector");

-- CreateIndex
CREATE INDEX "ArticleChunk_textVector_idx" ON "ArticleChunk" USING GIN ("textVector");

-- CreateIndex
CREATE INDEX "ArticleInsights_keywords_idx" ON "ArticleInsights"("keywords");

-- CreateIndex
CREATE INDEX "ArticleInsights_topics_idx" ON "ArticleInsights"("topics");

-- CreateIndex
CREATE INDEX "QACache_retrievalMethod_idx" ON "QACache"("retrievalMethod");

-- CreateIndex
CREATE INDEX "QACache_expiresAt_idx" ON "QACache"("expiresAt");
