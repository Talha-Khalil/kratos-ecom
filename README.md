# SpikeStore Backend

Express + TypeScript REST API for the SpikeStore e-commerce platform, backed by a Neon Postgres database via Drizzle ORM.

---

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

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Open `.env` and fill in:

```env
DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
JWT_SECRET=any-long-random-string
PORT=3000
NODE_ENV=development
```

**Getting your Neon `DATABASE_URL`:** Go to [console.neon.tech](https://console.neon.tech) → select your project → **Connection Details** → copy the connection string.

### 3. Push schema to database

```bash
npm run db:push
```

### 4. Seed the database

```bash
npm run db:seed
```

### 5. Start the dev server

```bash
npm run dev
```

Server runs on `http://localhost:3000`.

- **API docs (Swagger):** http://localhost:3000/api/docs
- **Health check:** http://localhost:3000/health

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled build |
| `npm run db:push` | Push schema changes to database |
| `npm run db:seed` | Seed initial data |
| `npm run db:studio` | Open Drizzle Studio (visual DB browser) |
