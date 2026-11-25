#!/usr/bin/env bash
set -e

echo "🚀 Starting NEXORA Stack..."

# Add Homebrew and pnpm to PATH
export PATH="/opt/homebrew/opt/postgresql@16/bin:/opt/homebrew/bin:/Users/niharranjanmohapatra/.local/share/pnpm:$PATH"

# Check PostgreSQL
if ! pg_isready -q 2>/dev/null; then
  echo "📦 Starting PostgreSQL service..."
  brew services start postgresql@16 || LC_ALL="en_US.UTF-8" postgres -D /opt/homebrew/var/postgresql@16 &
  sleep 3
fi

# Ensure database exists
echo "🔍 Ensuring database nexora_db exists..."
createdb nexora_db 2>/dev/null || true

# Prisma push and seed
echo "🌱 Initializing Prisma database schema and seed data..."
cd apps/api
npx prisma db push --accept-data-loss
pnpm prisma:seed
cd ../..

echo "✨ Database is initialized and populated with demo accounts!"
echo "🚀 Starting Backend on http://localhost:4000 and Frontend on http://localhost:3000..."

# Start servers in parallel
pnpm dev
