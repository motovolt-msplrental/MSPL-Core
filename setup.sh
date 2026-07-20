#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────────────────
# MSPL-Core Setup Script
# Run this from Git Bash after the scaffold is created.
# Usage:  cd /c/Projects/MSPL-Core && bash setup.sh
# ─────────────────────────────────────────────────────────

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

echo "================================"
echo "  MSPL-Core Project Setup"
echo "================================"

# ── 1. Clean up test file ──────────────────────────────
if [ -f test.txt ]; then
  rm test.txt
  echo "✓ Removed test.txt"
fi

# ── 2. Initialize Git ──────────────────────────────────
if [ ! -d .git ]; then
  git init
  echo "✓ Git repository initialized"
else
  echo "• Git already initialized"
fi

# ── 3. Install dependencies ────────────────────────────
echo ""
echo "Installing npm dependencies..."
npm install
echo "✓ Dependencies installed"

# ── 4. Build shared package ────────────────────────────
echo ""
echo "Building shared package..."
npm run build:shared
echo "✓ Shared package built"

# ── 5. Type-check all packages ─────────────────────────
echo ""
echo "Running type-check..."
npm run typecheck
echo "✓ Type-check passed"

# ── 6. Build all packages ──────────────────────────────
echo ""
echo "Building all packages..."
npm run build
echo "✓ All packages built"

# ── 7. Git commit ──────────────────────────────────────
if [ -z "$(git log --oneline 2>/dev/null)" ]; then
  git add .
  git commit -m "Initial scaffold: npm workspace monorepo with React, Express, Prisma, Docker, JWT auth"
  echo "✓ Initial commit created"
else
  echo "• Commit already exists"
fi

# ── 8. Prisma generate (if schema exists) ──────────────
echo ""
echo "Generating Prisma client..."
npx prisma generate --schema=packages/backend/prisma/schema.prisma 2>/dev/null || echo "• Prisma generate skipped (check DATABASE_URL)"

echo ""
echo "================================"
echo "  ✅ Setup Complete!"
echo "================================"
echo ""
echo "Next steps:"
echo "  1. Copy .env.example to .env and edit values"
echo "  2. Start PostgreSQL:  docker compose -f docker/docker-compose.yml up -d postgres"
echo "  3. Run migrations:    npm run db:migrate"
echo "  4. Seed database:     npm run db:seed -w packages/backend"
echo "  5. Start dev server:  npm run dev"
echo ""
