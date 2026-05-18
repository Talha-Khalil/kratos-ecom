# SpikeStore Frontend Implementation Guide

Next.js 16 (App Router) · React 19 · shadcn/ui (radix-nova) · Tailwind v4

---

## Critical Next.js 16 Differences

Before writing any code, note these breaking changes from earlier versions:

**`params` is now a Promise — always await it:**
```tsx
// page.tsx
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params  // ← required
}
```

**`fetch` is NOT cached by default.** To cache a server-side fetch, add the `use cache` directive:
```tsx
async function getProducts() {
  'use cache'
  return fetch('http://localhost:3000/api/products').then(r => r.json())
}
```

**Pages and layouts are Server Components by default.** Add `'use client'` only at the interactive boundary — not in every file.

---

## Environment Setup

Create `.env.local` in the frontend root:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

This is the only env var needed. It's prefixed with `NEXT_PUBLIC_` so it's available in both Server and Client Components.

---

## Recommended Folder Structure

```
app/
├── (auth)/                  # Route group — no shared layout, just logical grouping
│   ├── login/page.tsx
│   └── register/page.tsx
├── (shop)/                  # Public storefront
│   ├── layout.tsx           # Shared header + footer
│   ├── page.tsx             # Home
│   ├── products/
│   │   ├── page.tsx         # Product listing
│   │   └── [id]/page.tsx    # Product detail
│   └── categories/
│       ├── page.tsx
│       └── [slug]/page.tsx
├── cart/page.tsx
├── checkout/page.tsx
├── orders/
│   ├── page.tsx
│   └── [id]/page.tsx
├── account/page.tsx
├── admin/
│   ├── layout.tsx           # Admin sidebar layout
│   ├── page.tsx             # Stats dashboard
│   ├── orders/page.tsx
│   ├── products/page.tsx
│   ├── categories/page.tsx
│   └── users/page.tsx
├── globals.css
└── layout.tsx               # Root layout — mounts AuthProvider

components/
├── ui/                      # shadcn components (auto-managed, don't edit)
├── layout/
│   ├── header.tsx           # Nav + cart icon + auth state
│   └── footer.tsx
├── products/
│   ├── product-card.tsx
│   ├── product-grid.tsx
│   └── product-filters.tsx  # Client Component (interactive filters)
├── cart/
│   └── cart-item.tsx
└── admin/
    └── stats-card.tsx

lib/
├── api.ts                   # Typed API client (see below)
└── utils.ts                 # cn() — already exists

context/
└── auth.tsx                 # AuthProvider + useAuth hook

hooks/
└── use-cart.ts              # Cart state (if not using server state)
```

---

## API Client — `lib/api.ts`

Create a single typed API module. All components import from here — never call `fetch` directly in components.

```ts
// lib/api.ts
const BASE = process.env.NEXT_PUBLIC_API_URL

function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Request failed')
  return data
}

// Auth
export const api = {
  auth: {
    register: (body: { email: string; password: string; name?: string }) =>
      request<{ token: string; user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) =>
      request<{ token: string; user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request<User>('/api/auth/me'),
  },
  categories: {
    list: () => request<Category[]>('/api/categories'),
    get: (slug: string) => request<Category & { productCount: number }>(`/api/categories/${slug}`),
  },
  products: {
    list: (params?: ProductFilters) => request<PaginatedProducts>(`/api/products?${new URLSearchParams(params as any)}`),
    get: (id: string) => request<Product>(`/api/products/${id}`),
  },
  cart: {
    get: () => request<CartItem[]>('/api/cart'),
    add: (body: { productId: string; quantity: number }) =>
      request<CartItem>('/api/cart', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, quantity: number) =>
      request<CartItem>(`/api/cart/${id}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
    remove: (id: string) => request(`/api/cart/${id}`, { method: 'DELETE' }),
    clear: () => request('/api/cart', { method: 'DELETE' }),
  },
  orders: {
    checkout: (body: { shippingAddress: object }) =>
      request<Order>('/api/orders', { method: 'POST', body: JSON.stringify(body) }),
    list: () => request<Order[]>('/api/orders'),
    get: (id: string) => request<Order>(`/api/orders/${id}`),
  },
  admin: {
    stats: () => request<Stats>('/api/admin/stats'),
    orders: () => request<Order[]>('/api/admin/orders'),
    updateOrderStatus: (id: string, status: OrderStatus) =>
      request<Order>(`/api/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
    users: () => request<User[]>('/api/admin/users'),
    categories: () => request<(Category & { productCount: number })[]>('/api/admin/categories'),
  },
}
```

Add types in `lib/types.ts`:

```ts
export type UserRole = 'user' | 'admin'
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export interface User { id: string; email: string; name: string | null; role: UserRole; createdAt: string }
export interface Category { id: string; name: string; slug: string; description: string | null; imageUrl: string | null; createdAt: string }
export interface Product { id: string; name: string; description: string | null; price: string; stock: number | null; categoryId: string | null; imageUrl: string | null; createdAt: string; updatedAt: string; category?: Category | null }
export interface CartItem { id: string; userId: string; productId: string; quantity: number; product: Product }
export interface OrderItem { id: string; orderId: string; productId: string; quantity: number; unitPrice: string; product: Product }
export interface Order { id: string; userId: string; status: OrderStatus; total: string; shippingAddress: object; createdAt: string; updatedAt: string; items: OrderItem[] }
export interface Stats { totalUsers: number; totalOrders: number; totalProducts: number; revenue: number }
export interface PaginatedProducts { data: Product[]; pagination: { page: number; limit: number; total: number; pages: number } }
export interface ProductFilters { categoryId?: string; categorySlug?: string; minPrice?: string; maxPrice?: string; search?: string; sort?: 'price_asc' | 'price_desc' | 'newest'; page?: string; limit?: string }
```

---

## Auth — `context/auth.tsx`

JWT is stored in `localStorage`. The provider reads it on mount and exposes `user`, `login`, `logout`.

```tsx
// context/auth.tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { User } from '@/lib/types'

interface AuthCtx {
  user: User | null
  token: string | null
  login: (token: string, user: User) => void
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('token')
    if (stored) {
      setToken(stored)
      api.auth.me().then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = (token: string, user: User) => {
    localStorage.setItem('token', token)
    setToken(token)
    setUser(user)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  return <AuthContext value={{ user, token, login, logout, loading }}>{children}</AuthContext>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
```

Mount `AuthProvider` in `app/layout.tsx` wrapping `{children}`.

---

## Pages

### `app/(shop)/page.tsx` — Home
**No API call needed.** Static hero + link to `/products` and `/categories`.

---

### `app/(shop)/products/page.tsx` — Product Listing
**API:** `GET /api/products?categorySlug=&minPrice=&maxPrice=&search=&sort=&page=&limit=`

- Server Component: fetch products on the server using `searchParams`
- Pass `searchParams` directly to `api.products.list()`
- `<ProductFilters />` is a **Client Component** — it reads/writes URL search params via `useSearchParams` + `useRouter`
- `<ProductGrid />` renders the product cards
- shadcn components to install: `card`, `badge`, `select`, `input`, `slider`, `pagination`

```tsx
// app/(shop)/products/page.tsx
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const filters = await searchParams
  const { data, pagination } = await api.products.list(filters)
  return (
    <>
      <ProductFilters />         {/* client, reads URL */}
      <ProductGrid products={data} />
      <Pagination meta={pagination} />
    </>
  )
}
```

---

### `app/(shop)/products/[id]/page.tsx` — Product Detail
**API:** `GET /api/products/:id`

- Server Component: fetch product server-side
- `<AddToCartButton />` is a **Client Component** — calls `api.cart.add()` on click
- Show product name, price, stock status, category badge, description
- shadcn: `badge`, `button`, `separator`

---

### `app/(shop)/categories/page.tsx` — Category Listing
**API:** `GET /api/categories`

- Server Component
- Grid of category cards linking to `/categories/[slug]`

---

### `app/(shop)/categories/[slug]/page.tsx` — Category Page
**APIs:** `GET /api/categories/:slug` (for name + count) + `GET /api/products?categorySlug=`

- Server Component: parallel-fetch both
- Renders product grid filtered to this category

---

### `app/(auth)/login/page.tsx` — Login
**API:** `POST /api/auth/login`

- **Client Component** (`'use client'`)
- On success: call `auth.login(token, user)`, redirect to `/` (or previous page)
- Show error from API response
- shadcn: `card`, `input`, `label`, `button`

---

### `app/(auth)/register/page.tsx` — Register
**API:** `POST /api/auth/register`

- **Client Component**
- Fields: email, name, password
- On success: call `auth.login(token, user)`, redirect to `/`

---

### `app/cart/page.tsx` — Cart
**APIs:** `GET /api/cart`, `PUT /api/cart/:id`, `DELETE /api/cart/:id`, `DELETE /api/cart`

- **Client Component** — cart is user-specific, loads after mount
- Show items with quantity controls, subtotal, clear cart button
- "Proceed to Checkout" → `/checkout`
- If cart is empty, show empty state with link to `/products`
- shadcn: `table`, `button`, `input` (for quantity), `separator`

---

### `app/checkout/page.tsx` — Checkout
**API:** `POST /api/orders`

Request body:
```json
{
  "shippingAddress": { "street": "", "city": "", "zip": "", "country": "" }
}
```

- **Client Component**
- Form with shipping address fields
- Show order summary from cart state
- On success: redirect to `/orders/[id]` with the returned order ID
- shadcn: `card`, `input`, `label`, `button`, `separator`

---

### `app/orders/page.tsx` — Order History
**API:** `GET /api/orders`

- **Client Component** (needs auth token)
- List of orders with status badge, total, date, link to detail
- Redirect to `/login` if unauthenticated
- shadcn: `badge`, `card`, `table`

Order status badge colors:
| Status | Color |
|---|---|
| pending | yellow |
| processing | blue |
| shipped | purple |
| delivered | green |
| cancelled | red |

---

### `app/orders/[id]/page.tsx` — Order Detail
**API:** `GET /api/orders/:id`

- **Client Component**
- Show order status, shipping address, items table with unit price × quantity, total
- `params` must be awaited: `const { id } = await params`

---

### `app/account/page.tsx` — Account
**API:** `GET /api/auth/me`

- **Client Component** — reads `useAuth().user`
- Display email, name, role, member since date

---

## Admin Pages

All admin pages are **Client Components** — they need the auth token and should redirect to `/login` if `user?.role !== 'admin'`.

Create `app/admin/layout.tsx` with a sidebar nav linking to all admin sections. Check `user.role === 'admin'` here and redirect otherwise.

### `app/admin/page.tsx` — Dashboard
**API:** `GET /api/admin/stats`

- Four stat cards: Total Users, Total Orders, Total Products, Revenue (delivered orders only)
- shadcn: `card`

### `app/admin/orders/page.tsx` — All Orders
**APIs:** `GET /api/admin/orders`, `PUT /api/admin/orders/:id/status`

- Table with all orders, inline status dropdown to update
- shadcn: `table`, `select`, `badge`

### `app/admin/products/page.tsx` — Products Management
**APIs:** `GET /api/products`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`

- Table with all products + edit/delete actions
- "New Product" button opens a modal/sheet with a form
- shadcn: `table`, `dialog`, `sheet`, `input`, `label`, `button`, `select` (for category)

### `app/admin/categories/page.tsx` — Categories Management
**API:** `GET /api/admin/categories`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`

- Table with name, slug, product count + CRUD actions
- Delete is blocked by the API if products exist — show the error message from the response
- shadcn: `table`, `dialog`, `input`, `label`, `button`

### `app/admin/users/page.tsx` — Users
**API:** `GET /api/admin/users`

- Read-only table: email, name, role, joined date
- shadcn: `table`, `badge`

---

## Installing shadcn Components

Run from the `frontend/` directory:

```bash
npx shadcn add button card badge input label select table dialog sheet separator pagination slider
```

All components install into `components/ui/`. Import them as `@/components/ui/button` etc.

---

## Header Component

`components/layout/header.tsx` is a **Client Component** — it reads auth state.

What it needs:
- Logo linking to `/`
- Nav links: Products, Categories
- Cart icon with item count badge (fetch `GET /api/cart` on mount if logged in)
- Auth state: show Login/Register links if not logged in, show user name + Logout if logged in
- Admin link visible only when `user.role === 'admin'`

---

## Route Protection Pattern

For pages that require auth, check at the top of the Client Component:

```tsx
'use client'
import { useAuth } from '@/context/auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function ProtectedPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  if (loading || !user) return null
  // render page
}
```

For admin pages, change the condition to `!loading && user?.role !== 'admin'`.

---

## Data Fetching Rules

| Scenario | Pattern |
|---|---|
| Public data (products, categories) | Server Component + `await api.*()` |
| User-specific data (cart, orders) | Client Component + `useEffect` + `api.*()` |
| Form submissions / mutations | Client Component + event handler + `api.*()` |
| Shared auth state | `useAuth()` hook from `AuthProvider` |

Do not use `useEffect` to fetch public data — fetch it in the Server Component and pass as props.
