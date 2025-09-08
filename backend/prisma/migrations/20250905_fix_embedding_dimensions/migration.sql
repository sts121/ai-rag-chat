-- Fix embedding dimensions from 1536 to 768 to match Gemini embeddings
-- First, clear existing embeddings that have wrong dimensions
TRUNCATE TABLE "ArticleChunk";

-- Then alter the column to use the correct vector dimensions
ALTER TABLE "ArticleChunk" ALTER COLUMN "embedding" TYPE vector(768);