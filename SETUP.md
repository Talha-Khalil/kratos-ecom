# SpikeStore Backend — Setup & Running Guide

## Default Credentials

After seeding the database these accounts are ready to use:

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@spikestore.com` | `Admin123!` |
| **User** | `user@spikestore.com` | `User123!` |

---

## Prerequisites

- Node.js 20+
- A [Neon](https://neon.tech) Postgres database (free tier works)

---

## 1. Install Dependencies

```bash
npm install
```

---

## 2. Configure Environment

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Open `.env` and set:

```env
DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
JWT_SECRET=any-long-random-string
PORT=3000
NODE_ENV=development
```

**Getting your Neon `DATABASE_URL`:**
1. Go to [console.neon.tech](https://console.neon.tech)
2. Select your project → **Connection Details**
3. Copy the **Connection string** (the pooler URL ending in `-pooler.neon.tech` is fine for dev)

---

## 3. Push Schema to Database

This creates all tables and Postgres enums in your database:

```bash
npm run db:push
```

You'll see `[✓] Changes applied` when it succeeds. Run this again any time you change `src/db/schema.ts`.

---

## 4. Seed the Database

Inserts initial data (2 users, 4 categories, 20 products):

```bash
npm run db:seed
```

**Seed credentials:**
| Email | Password | Role |
|---|---|---|
| `admin@spikestore.com` | `Admin123!` | admin |
| `user@spikestore.com` | `User123!` | user |

> If you re-run the seed on a non-empty database it will fail with a duplicate email error. Either clear the `users` table first or truncate via Drizzle Studio (see below).

---

## 5. Run the Dev Server

```bash
npm run dev
```

The server starts on `http://localhost:3000` with hot reload. You should see:

```
SpikeStore running on port 3000
```

**API docs (Swagger UI):** [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

**Health check:** [http://localhost:3000/health](http://localhost:3000/health)

---

## Changing the Database

### Switch to a different Neon DB

Update `DATABASE_URL` in `.env` to point to the new database, then:

```bash
npm run db:push   # create tables in the new DB
npm run db:seed   # populate with initial data
```

### Modify the schema

1. Edit `src/db/schema.ts`
2. Run `npm run db:push` — Drizzle will diff and apply the changes

> **Note:** `db:push` is destructive for some changes (e.g. dropping columns). For production use, switch to `drizzle-kit generate` + `drizzle-kit migrate`.

### Browse the database visually

```bash
npm run db:studio
```

Opens Drizzle Studio in your browser — lets you view, edit, and delete rows without writing SQL.

### Reset the database completely

If you need a clean slate (e.g. to re-seed):

1. Open Drizzle Studio (`npm run db:studio`) and delete rows manually, **or**
2. In the Neon console, use the **SQL Editor** and run:
   ```sql
   DROP SCHEMA public CASCADE;
   CREATE SCHEMA public;
   ```
3. Then re-push and re-seed:
   ```bash
   npm run db:push
   npm run db:seed
   ```
