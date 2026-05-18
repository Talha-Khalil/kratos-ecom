# SpikeStore Frontend

Next.js 16 storefront for the SpikeStore e-commerce platform.

---

## Default Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@spikestore.com` | `Admin123!` |
| **User** | `user@spikestore.com` | `User123!` |

---

## Prerequisites

- Node.js 20+
- SpikeStore backend running on `http://localhost:3000`

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Start the dev server

```bash
npm run dev
```

App runs on `http://localhost:3001`.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
