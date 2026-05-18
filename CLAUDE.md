# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start server with hot reload (tsx watch)
npm run build        # Compile TypeScript to dist/
npm run start        # Run compiled output

npm run db:push      # Sync schema to Neon DB (no migration files generated)
npm run db:seed      # Seed: 2 users, 4 categories, 20 products
npm run db:studio    # Open Drizzle Studio (visual DB browser)

npx tsc --noEmit     # Type-check without emitting
```

No test runner is configured yet.

## Environment

Copy `.env.example` to `.env` and fill in:
- `DATABASE_URL` — Neon Postgres connection string (pooler URL is fine for dev)
- `JWT_SECRET` — any long random string
- `PORT` — defaults to `3000`

## Architecture

**Entry point:** `src/index.ts` — mounts all routers under `/api/*` and serves Swagger UI at `/api/docs`.

**Request flow:** `routes/` → `middleware/` → `controllers/` → `db/`

### Auth pattern

Protected routes use the `authenticate` middleware (`src/middleware/auth.ts`), which decodes the JWT and attaches `req.user: { id, role }`. Admin routes additionally use `adminGuard` (`src/middleware/adminGuard.ts`).

Controllers that need `req.user` import `AuthRequest` from `../middleware/auth` and cast: `(req as AuthRequest).user!`.

### Database layer

- **Schema:** `src/db/schema.ts` — single source of truth for all 6 tables and 2 Postgres enums (`user_role`, `order_status`). All PKs are `uuid().defaultRandom()` (DB-generated).
- **Client:** `src/db/index.ts` — exports a single `db` instance (Drizzle + `pg.Pool`). Import it in controllers as `import { db } from '../db'`.
- **Migrations:** `drizzle-kit push` is used (not `generate`). Schema changes go in `schema.ts` and are synced with `npm run db:push`. There are no migration files.

### Key schema decisions

- `products` and `orders` have `updatedAt`; other tables do not. Manually set `updatedAt: new Date()` in update queries for these two tables.
- `products.stock` is `integer | null` in TypeScript — use `?? 0` when doing arithmetic.
- `order_items.unitPrice` is a price snapshot — it stores the price at time of purchase, independent of `products.price`.

### Checkout transaction

`orderController.ts → checkout` wraps four operations in a Drizzle transaction: insert order → insert order items → decrement product stock → clear cart. Any new checkout logic must stay inside `db.transaction(async (tx) => { ... })`.

### API docs

The full OpenAPI 3.0 spec lives in `src/docs/swagger.ts` as a plain TypeScript object. When adding or changing endpoints, update the corresponding path and schema entries in that file.
