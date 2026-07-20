# MSPL-Core

> Production-ready full-stack monorepo scaffold — React + TypeScript + Vite frontend, Express + TypeScript backend, Prisma ORM with PostgreSQL.

## 📦 Architecture

```
MSPL-Core/
├── packages/
│   ├── shared/         # Shared types, constants & utilities
│   ├── frontend/       # React + Vite SPA
│   └── backend/        # Express REST API + Prisma
├── docker/             # Docker Compose & Dockerfiles
└── .github/            # CI/CD workflows
```

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Build shared package
npm run build:shared

# 3. Start PostgreSQL (Docker)
docker compose -f docker/docker-compose.yml up -d

# 4. Run database migrations
npm run db:migrate

# 5. Start dev servers (frontend + backend concurrently)
npm run dev
```

## 📜 Available Scripts

| Script              | Description                               |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Start all dev servers                     |
| `npm run build`     | Build all packages                        |
| `npm run typecheck` | Run TypeScript type checking              |
| `npm run lint`      | Lint all source files                     |
| `npm run format`    | Format code with Prettier                 |
| `npm run db:migrate`| Run Prisma migrations                     |
| `npm run db:studio` | Open Prisma Studio                        |

## 🐳 Docker

```bash
docker compose -f docker/docker-compose.yml up --build
```

## 🔧 Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

## 🛠 Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Backend:** Express.js, TypeScript
- **Database:** PostgreSQL via Prisma ORM
- **DevOps:** Docker, GitHub Actions
- **Tooling:** ESLint, Prettier, npm workspaces

## 📄 License

MIT
