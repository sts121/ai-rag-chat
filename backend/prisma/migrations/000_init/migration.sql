-- backend/prisma/migrations/000_init/migration.sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Prisma will create tables after this