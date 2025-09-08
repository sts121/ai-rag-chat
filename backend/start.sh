#!/bin/sh
set -e

echo "🚀 Starting Article Chat Backend..."

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 2

# Run database migrations
echo "📦 Running database migrations..."
npx prisma migrate deploy

# Generate Prisma client (in case of schema changes)
echo "🔧 Generating Prisma client..."
npx prisma generate

echo "✅ Database setup completed successfully"

# Start the application
echo "🎯 Starting NestJS application..."
node dist/main.js