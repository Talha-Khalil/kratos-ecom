# SpikeStore — Frontend PRD

**Version:** 1.1 | **Stack:** Next.js 14 · TypeScript · Tailwind CSS · shadcn/ui

---

## Overview

Customer-facing storefront + admin panel for SpikeStore. Server and client components using the Next.js App Router.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Components | shadcn/ui |
| State | Zustand (cart) + React Query (server data) |
| Forms | React Hook Form + Zod |
| HTTP | Axios |

---

## Folder Structure

```
client/
├── app/
│   ├── (store)/
│   │   ├── page.tsx              # Home / product listing
│   │   ├── products/[id]/page.tsx
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx
│   │   └── orders/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── admin/
│   │   ├── layout.tsx            # Admin guard layout
│   │   ├── page.tsx              # Dashboard
│   │   ├── products/page.tsx
│   │   ├── orders/page.tsx
│   │   └── users/page.tsx
│   ├── layout.tsx                # Root layout
│   └── globals.css
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Footer.tsx
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductFilters.tsx
│   │   └── CategoryBar.tsx       # Horizontal scrollable category pills
│   ├── cart/
│   │   ├── CartDrawer.tsx
│   │   └── CartItem.tsx
│   └── admin/
│       ├── StatsCard.tsx
│       └── OrderTable.tsx
├── lib/
│   ├── api.ts                    # Axios instance
│   ├── auth.ts                   # Token helpers
│   └── utils.ts
├── store/
│   └── cartStore.ts              # Zustand cart
├── hooks/
│   ├── useProducts.ts
│   ├── useCategories.ts          # Fetches /api/categories
│   ├── useCart.ts
│   └── useAuth.ts
├── types/
│   └── index.ts
├── .env.local.example
├── tailwind.config.ts
├── next.config.ts
└── package.json
```

---

## Pages & Routes

### Public
| Route | Component | Description |
|---|---|---|
| `/` | Home | Product grid + CategoryBar + filters + hero |
| `/products/:id` | ProductDetail | Images, price, add to cart |
| `/categories` | Categories | All category cards grid |
| `/categories/:slug` | CategoryPage | Products filtered by category |
| `/login` | Login | Email/password form |
| `/register` | Register | Sign up form |

### Protected (logged-in users)
| Route | Component | Description |
|---|---|---|
| `/cart` | Cart | Items, quantities, subtotal |
| `/checkout` | Checkout | Address form + order submit |
| `/orders` | Orders | Order history list |
| `/orders/:id` | OrderDetail | Single order status + items |

### Admin (role: admin)
| Route | Component | Description |
|---|---|---|
| `/admin` | Dashboard | Stats: revenue, orders, users |
| `/admin/products` | Products | CRUD table |
| `/admin/categories` | Categories | CRUD: name, slug, image |
| `/admin/orders` | Orders | All orders + status update |
| `/admin/users` | Users | User list |

---

## Key Components

### CategoryBar
- Horizontally scrollable row of category pills at the top of the product listing page
- Each pill shows category name (+ optional icon/emoji)
- Active category pill is highlighted (Indigo-600 bg, white text)
- "All" pill always first — clears category filter
- Clicking a pill sets `?categorySlug=` in URL search params
- Data fetched from `useCategories()` — cached via React Query

### ProductFilters
- Category select dropdown (shadcn `Select`) — mirrors CategoryBar for sidebar use on `/` and `/categories/:slug`
- Price range slider (shadcn `Slider`)
- Search input with 300ms debounce
- Sort: price asc/desc, newest
- "Clear filters" button resets all params
- All state lives in URL search params for shareable, bookmarkable links

### CartDrawer
- Sheet component from shadcn
- Opens from Navbar cart icon
- Shows items, quantities, remove button
- Running total
- "Checkout" CTA button

### Protected Route (Admin Layout)
```tsx
// app/admin/layout.tsx
// Reads JWT from localStorage
// Decodes role — if not 'admin', redirect to /login
```

### Auth State
- JWT stored in `localStorage`
- Axios interceptor attaches `Authorization: Bearer` header on every request
- On 401 response → clear token → redirect to `/login`

---

## State Management

### Zustand Cart Store
```ts
// store/cartStore.ts
interface CartStore {
  items: CartItem[]
  addItem: (product, qty) => void
  removeItem: (id) => void
  updateQty: (id, qty) => void
  clearCart: () => void
  total: () => number
}
```

Cart syncs to backend on login. Guest cart lives in Zustand only.

### React Query
- `useCategories()` — all categories list, long cache (staleTime: 10min)
- `useProducts(filters)` — paginated product list, accepts `categorySlug` / `categoryId`
- `useProduct(id)` — single product (includes joined category)
- `useOrders()` — user order history
- `useAdminStats()` — dashboard stats

---

## UI / Design System

- **Primary color:** Slate-900
- **Accent:** Indigo-600
- **Font:** Inter (next/font)
- **Breakpoints:** Mobile-first, responsive at sm/md/lg
- shadcn components used: Button, Card, Input, Select, Slider, Sheet, Table, Badge, Dialog, Toast

---

## Forms & Validation

All forms use React Hook Form + Zod schemas.

**Checkout fields:** name, email, address line 1, city, postal code, country  
**Login:** email, password  
**Register:** name, email, password (min 8 chars), confirm password  
**Product (admin):** name, description, price, stock, category, image URL

---

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Error & Loading States

- Skeleton cards during product fetch (shadcn `Skeleton`)
- Toast notifications for cart actions, order success, errors
- Empty state illustrations for empty cart / no orders
- Form field-level validation messages

---

## NPM Scripts

```json
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "next lint"
```

---

## Credentials (from seed)

| Role | Email | Password |
|---|---|---|
| Admin | admin@spikestore.com | Admin123! |
| User | user@spikestore.com | User123! |