# SpikeStore Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete SpikeStore customer storefront + admin panel on a Next.js 16 App Router scaffold.

**Architecture:** Server Components fetch public data (products, categories); Client Components handle user-specific state (cart, orders, auth). Axios handles all HTTP with an auth interceptor. React Query caches server state; Zustand manages cart-drawer UI state. React Hook Form + Zod validates every form.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind v4, shadcn/ui, Axios, Zustand, TanStack React Query v5, React Hook Form, Zod

**Server:** Running at `http://localhost:3000` — set `NEXT_PUBLIC_API_URL=http://localhost:3000`

---

## File Map

```
.env.local                                  ← API base URL
lib/
  types.ts                                  ← all shared TS types
  axios.ts                                  ← Axios instance + auth interceptors
  api.ts                                    ← typed API methods (uses axios.ts)
  query-client.tsx                          ← ReactQueryClientProvider (client)
  utils.ts                                  ← cn() (already exists)
context/
  auth.tsx                                  ← AuthProvider + useAuth hook
store/
  cart-store.ts                             ← Zustand: drawer open/close state
hooks/
  use-categories.ts                         ← useCategories() React Query hook
  use-products.ts                           ← useProducts(filters) React Query hook
  use-cart.ts                               ← useCart(), useAddToCart(), mutations
  use-admin.ts                              ← useAdminStats(), useAdminOrders(), etc.
components/
  layout/
    header.tsx                              ← nav + cart icon + auth (Client)
    footer.tsx                              ← static footer (Server)
  products/
    category-bar.tsx                        ← horizontal scrollable pills (Client)
    product-filters.tsx                     ← filters sidebar (Client)
    product-card.tsx                        ← product card (Server)
    product-grid.tsx                        ← grid wrapper (Server)
    add-to-cart-button.tsx                  ← "Add to Cart" CTA (Client)
  cart/
    cart-drawer.tsx                         ← Sheet cart drawer (Client)
    cart-item.tsx                           ← single row in drawer/page (Client)
  admin/
    stats-card.tsx                          ← stat metric card (Server)
app/
  layout.tsx                                ← root layout: QueryProvider + AuthProvider
  (shop)/
    layout.tsx                              ← header + footer shell
    page.tsx                                ← Home = product listing (Server)
    products/[id]/page.tsx                  ← product detail (Server)
    categories/page.tsx                     ← category grid (Server)
    categories/[slug]/page.tsx              ← filtered product grid (Server)
  (auth)/
    login/page.tsx                          ← login form (Client)
    register/page.tsx                       ← register form (Client)
  cart/page.tsx                             ← full cart page (Client)
  checkout/page.tsx                         ← checkout form (Client)
  orders/page.tsx                           ← order history (Client)
  orders/[id]/page.tsx                      ← order detail (Client)
  account/page.tsx                          ← account info (Client)
  admin/
    layout.tsx                              ← sidebar + admin auth guard (Client)
    page.tsx                                ← stats dashboard (Client)
    orders/page.tsx                         ← all orders + status update (Client)
    products/page.tsx                       ← products CRUD (Client)
    categories/page.tsx                     ← categories CRUD (Client)
    users/page.tsx                          ← read-only user table (Client)
```

---

## Task 1: Install Dependencies + shadcn Components

**Files:**
- Modify: `package.json` (via npm install)

- [ ] **Step 1: Install npm packages**

```bash
cd /Users/abdullahsalman/Desktop/kratos-ecom/frontend
npm install axios zustand @tanstack/react-query react-hook-form zod @hookform/resolvers
```

Expected: packages added, no peer-dep errors.

- [ ] **Step 2: Install shadcn components**

```bash
npx shadcn add button card badge input label select table dialog sheet separator pagination slider skeleton sonner
```

Accept all prompts. Components land in `components/ui/`.

- [ ] **Step 3: Create `.env.local`**

```bash
echo "NEXT_PUBLIC_API_URL=http://localhost:3000" > .env.local
```

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json components/ui .env.local
git commit -m "chore: install axios, zustand, react-query, rhf, zod + shadcn components"
```

---

## Task 2: Types

**Files:**
- Create: `lib/types.ts`

- [ ] **Step 1: Create `lib/types.ts`**

```ts
// lib/types.ts
export type UserRole = 'user' | 'admin'
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'

export interface User {
  id: string
  email: string
  name: string | null
  role: UserRole
  createdAt: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  createdAt: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  price: string
  stock: number | null
  categoryId: string | null
  imageUrl: string | null
  createdAt: string
  updatedAt: string
  category?: Category | null
}

export interface CartItem {
  id: string
  userId: string
  productId: string
  quantity: number
  product: Product
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  quantity: number
  unitPrice: string
  product: Product
}

export interface Order {
  id: string
  userId: string
  status: OrderStatus
  total: string
  shippingAddress: {
    street: string
    city: string
    zip: string
    country: string
  }
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

export interface Stats {
  totalUsers: number
  totalOrders: number
  totalProducts: number
  revenue: number
}

export interface PaginatedProducts {
  data: Product[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface ProductFilters {
  categoryId?: string
  categorySlug?: string
  minPrice?: string
  maxPrice?: string
  search?: string
  sort?: 'price_asc' | 'price_desc' | 'newest'
  page?: string
  limit?: string
}
```

- [ ] **Step 2: Verify TypeScript sees no errors**

```bash
npx tsc --noEmit
```

Expected: no output (clean).

- [ ] **Step 3: Commit**

```bash
git add lib/types.ts
git commit -m "feat: add shared TypeScript types"
```

---

## Task 3: Axios Instance

**Files:**
- Create: `lib/axios.ts`

- [ ] **Step 1: Create `lib/axios.ts`**

```ts
// lib/axios.ts
import axios from 'axios'

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

instance.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

instance.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error.response?.data?.error ?? 'Request failed')
  }
)

export default instance
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add lib/axios.ts
git commit -m "feat: add Axios instance with auth interceptors"
```

---

## Task 4: API Client

**Files:**
- Create: `lib/api.ts`

- [ ] **Step 1: Create `lib/api.ts`**

```ts
// lib/api.ts
import ax from './axios'
import type {
  User, Category, Product, CartItem, Order,
  Stats, PaginatedProducts, ProductFilters, OrderStatus
} from './types'

export const api = {
  auth: {
    register: (body: { email: string; password: string; name?: string }) =>
      ax.post<{ token: string; user: User }>('/api/auth/register', body).then(r => r.data),
    login: (body: { email: string; password: string }) =>
      ax.post<{ token: string; user: User }>('/api/auth/login', body).then(r => r.data),
    me: () => ax.get<User>('/api/auth/me').then(r => r.data),
  },
  categories: {
    list: () => ax.get<Category[]>('/api/categories').then(r => r.data),
    get: (slug: string) =>
      ax.get<Category & { productCount: number }>(`/api/categories/${slug}`).then(r => r.data),
  },
  products: {
    list: (params?: ProductFilters) =>
      ax.get<PaginatedProducts>('/api/products', { params }).then(r => r.data),
    get: (id: string) => ax.get<Product>(`/api/products/${id}`).then(r => r.data),
    create: (body: Partial<Product>) =>
      ax.post<Product>('/api/products', body).then(r => r.data),
    update: (id: string, body: Partial<Product>) =>
      ax.put<Product>(`/api/products/${id}`, body).then(r => r.data),
    delete: (id: string) => ax.delete(`/api/products/${id}`),
  },
  cart: {
    get: () => ax.get<CartItem[]>('/api/cart').then(r => r.data),
    add: (body: { productId: string; quantity: number }) =>
      ax.post<CartItem>('/api/cart', body).then(r => r.data),
    update: (id: string, quantity: number) =>
      ax.put<CartItem>(`/api/cart/${id}`, { quantity }).then(r => r.data),
    remove: (id: string) => ax.delete(`/api/cart/${id}`),
    clear: () => ax.delete('/api/cart'),
  },
  orders: {
    checkout: (body: { shippingAddress: object }) =>
      ax.post<Order>('/api/orders', body).then(r => r.data),
    list: () => ax.get<Order[]>('/api/orders').then(r => r.data),
    get: (id: string) => ax.get<Order>(`/api/orders/${id}`).then(r => r.data),
  },
  admin: {
    stats: () => ax.get<Stats>('/api/admin/stats').then(r => r.data),
    orders: () => ax.get<Order[]>('/api/admin/orders').then(r => r.data),
    updateOrderStatus: (id: string, status: OrderStatus) =>
      ax.put<Order>(`/api/admin/orders/${id}/status`, { status }).then(r => r.data),
    users: () => ax.get<User[]>('/api/admin/users').then(r => r.data),
    categories: () =>
      ax.get<(Category & { productCount: number })[]>('/api/admin/categories').then(r => r.data),
    createCategory: (body: Partial<Category>) =>
      ax.post<Category>('/api/categories', body).then(r => r.data),
    updateCategory: (id: string, body: Partial<Category>) =>
      ax.put<Category>(`/api/categories/${id}`, body).then(r => r.data),
    deleteCategory: (id: string) => ax.delete(`/api/categories/${id}`),
  },
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add lib/api.ts
git commit -m "feat: add typed API client"
```

---

## Task 5: React Query Provider

**Files:**
- Create: `lib/query-client.tsx`

- [ ] **Step 1: Create `lib/query-client.tsx`**

```tsx
// lib/query-client.tsx
'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

export function ReactQueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
  }))
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add lib/query-client.tsx
git commit -m "feat: add React Query client provider"
```

---

## Task 6: Auth Context

**Files:**
- Create: `context/auth.tsx`

- [ ] **Step 1: Create `context/auth.tsx`**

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
      api.auth
        .me()
        .then(setUser)
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false))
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

  return (
    <AuthContext value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add context/auth.tsx
git commit -m "feat: add AuthProvider and useAuth hook"
```

---

## Task 7: Zustand Cart Store

**Files:**
- Create: `store/cart-store.ts`

- [ ] **Step 1: Create `store/cart-store.ts`**

```ts
// store/cart-store.ts
import { create } from 'zustand'

interface CartStore {
  isOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  toggleDrawer: () => void
}

export const useCartStore = create<CartStore>((set) => ({
  isOpen: false,
  openDrawer: () => set({ isOpen: true }),
  closeDrawer: () => set({ isOpen: false }),
  toggleDrawer: () => set((s) => ({ isOpen: !s.isOpen })),
}))
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add store/cart-store.ts
git commit -m "feat: add Zustand cart drawer store"
```

---

## Task 8: Root Layout

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Update `app/layout.tsx`**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/auth'
import { ReactQueryProvider } from '@/lib/query-client'
import { Toaster } from '@/components/ui/sonner'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'SpikeStore',
  description: 'Your one-stop spike shop',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[--font-geist]">
        <ReactQueryProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </ReactQueryProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Start dev server and verify root renders without errors**

```bash
npm run dev
```

Open `http://localhost:3001` (Next.js will pick 3001 since 3000 is taken). Expect a blank page with no console errors.

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: mount AuthProvider and ReactQueryProvider in root layout"
```

---

## Task 9: Footer

**Files:**
- Create: `components/layout/footer.tsx`

- [ ] **Step 1: Create `components/layout/footer.tsx`**

```tsx
// components/layout/footer.tsx
export default function Footer() {
  return (
    <footer className="border-t bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between text-sm text-zinc-500">
        <span>© {new Date().getFullYear()} SpikeStore</span>
        <nav className="flex gap-6">
          <a href="/products" className="hover:text-zinc-900 transition-colors">Products</a>
          <a href="/categories" className="hover:text-zinc-900 transition-colors">Categories</a>
        </nav>
      </div>
    </footer>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/footer.tsx
git commit -m "feat: add Footer component"
```

---

## Task 10: React Query Hooks — Categories + Products

**Files:**
- Create: `hooks/use-categories.ts`
- Create: `hooks/use-products.ts`

- [ ] **Step 1: Create `hooks/use-categories.ts`**

```ts
// hooks/use-categories.ts
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: api.categories.list,
    staleTime: 10 * 60 * 1000,
  })
}
```

- [ ] **Step 2: Create `hooks/use-products.ts`**

```ts
// hooks/use-products.ts
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { ProductFilters } from '@/lib/types'

export function useProducts(filters?: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => api.products.list(filters),
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: () => api.products.get(id),
    enabled: !!id,
  })
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add hooks/use-categories.ts hooks/use-products.ts
git commit -m "feat: add useCategories and useProducts React Query hooks"
```

---

## Task 11: Cart Hook

**Files:**
- Create: `hooks/use-cart.ts`

- [ ] **Step 1: Create `hooks/use-cart.ts`**

```ts
// hooks/use-cart.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuth } from '@/context/auth'

export function useCart() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['cart'],
    queryFn: api.cart.get,
    enabled: !!user,
  })
}

export function useAddToCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cart.add,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useUpdateCartItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      api.cart.update(id, quantity),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useRemoveCartItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cart.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useClearCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.cart.clear,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add hooks/use-cart.ts
git commit -m "feat: add cart React Query hooks"
```

---

## Task 12: Admin Hooks

**Files:**
- Create: `hooks/use-admin.ts`

- [ ] **Step 1: Create `hooks/use-admin.ts`**

```ts
// hooks/use-admin.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { OrderStatus, Category, Product } from '@/lib/types'

export function useAdminStats() {
  return useQuery({ queryKey: ['admin', 'stats'], queryFn: api.admin.stats })
}

export function useAdminOrders() {
  return useQuery({ queryKey: ['admin', 'orders'], queryFn: api.admin.orders })
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api.admin.updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'orders'] }),
  })
}

export function useAdminUsers() {
  return useQuery({ queryKey: ['admin', 'users'], queryFn: api.admin.users })
}

export function useAdminCategories() {
  return useQuery({ queryKey: ['admin', 'categories'], queryFn: api.admin.categories })
}

export function useCreateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<Category>) => api.admin.createCategory(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'categories'] }),
  })
}

export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<Category> & { id: string }) =>
      api.admin.updateCategory(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'categories'] }),
  })
}

export function useDeleteCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.admin.deleteCategory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'categories'] }),
  })
}

export function useAdminProducts() {
  return useQuery({ queryKey: ['admin', 'products'], queryFn: () => api.products.list({ limit: '100' }) })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<Product>) => api.products.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'products'] }),
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<Product> & { id: string }) =>
      api.products.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'products'] }),
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.products.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'products'] }),
  })
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add hooks/use-admin.ts
git commit -m "feat: add admin React Query hooks"
```

---

## Task 13: CategoryBar Component

**Files:**
- Create: `components/products/category-bar.tsx`

- [ ] **Step 1: Create `components/products/category-bar.tsx`**

```tsx
// components/products/category-bar.tsx
'use client'
import { useCategories } from '@/hooks/use-categories'
import { useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

export function CategoryBar() {
  const { data: categories = [] } = useCategories()
  const params = useSearchParams()
  const router = useRouter()
  const active = params.get('categorySlug')

  const set = (slug: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (slug) next.set('categorySlug', slug)
    else next.delete('categorySlug')
    next.delete('page')
    router.push(`/?${next}`)
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
      <button
        onClick={() => set(null)}
        className={cn(
          'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
          !active
            ? 'bg-indigo-600 text-white'
            : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
        )}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => set(cat.slug)}
          className={cn(
            'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
            active === cat.slug
              ? 'bg-indigo-600 text-white'
              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
          )}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/products/category-bar.tsx
git commit -m "feat: add CategoryBar component"
```

---

## Task 14: ProductCard + ProductGrid

**Files:**
- Create: `components/products/product-card.tsx`
- Create: `components/products/product-grid.tsx`

- [ ] **Step 1: Create `components/products/product-card.tsx`**

```tsx
// components/products/product-card.tsx
import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import type { Product } from '@/lib/types'

export function ProductCard({ product }: { product: Product }) {
  const inStock = product.stock === null || product.stock > 0
  return (
    <Link href={`/products/${product.id}`}>
      <Card className="overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col">
        <div className="relative aspect-square bg-zinc-100">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-zinc-400 text-sm">
              No image
            </div>
          )}
        </div>
        <CardContent className="p-4 flex-1">
          <p className="font-medium text-zinc-900 line-clamp-2">{product.name}</p>
          {product.category && (
            <Badge variant="secondary" className="mt-1 text-xs">
              {product.category.name}
            </Badge>
          )}
        </CardContent>
        <CardFooter className="px-4 pb-4 flex items-center justify-between">
          <span className="font-semibold text-zinc-900">${Number(product.price).toFixed(2)}</span>
          <Badge variant={inStock ? 'outline' : 'destructive'} className="text-xs">
            {inStock ? 'In stock' : 'Out of stock'}
          </Badge>
        </CardFooter>
      </Card>
    </Link>
  )
}
```

- [ ] **Step 2: Create `components/products/product-grid.tsx`**

```tsx
// components/products/product-grid.tsx
import { ProductCard } from './product-card'
import type { Product } from '@/lib/types'

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-16 text-zinc-500">
        No products found. Try adjusting your filters.
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/products/product-card.tsx components/products/product-grid.tsx
git commit -m "feat: add ProductCard and ProductGrid components"
```

---

## Task 15: ProductFilters Component

**Files:**
- Create: `components/products/product-filters.tsx`

- [ ] **Step 1: Create `components/products/product-filters.tsx`**

```tsx
// components/products/product-filters.tsx
'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function ProductFilters() {
  const params = useSearchParams()
  const router = useRouter()

  const [search, setSearch] = useState(params.get('search') ?? '')
  const [minPrice, setMinPrice] = useState(params.get('minPrice') ?? '')
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') ?? '')

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(params.toString())
      if (search) next.set('search', search)
      else next.delete('search')
      next.delete('page')
      router.push(`/?${next}`)
    }, 300)
    return () => clearTimeout(t)
  }, [search]) // eslint-disable-line react-hooks/exhaustive-deps

  const setSort = (sort: string) => {
    const next = new URLSearchParams(params.toString())
    if (sort === 'default') next.delete('sort')
    else next.set('sort', sort)
    next.delete('page')
    router.push(`/?${next}`)
  }

  const applyPrice = () => {
    const next = new URLSearchParams(params.toString())
    if (minPrice) next.set('minPrice', minPrice)
    else next.delete('minPrice')
    if (maxPrice) next.set('maxPrice', maxPrice)
    else next.delete('maxPrice')
    next.delete('page')
    router.push(`/?${next}`)
  }

  const clear = () => {
    setSearch('')
    setMinPrice('')
    setMaxPrice('')
    router.push('/')
  }

  const hasFilters =
    params.has('search') ||
    params.has('minPrice') ||
    params.has('maxPrice') ||
    params.has('sort') ||
    params.has('categorySlug')

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <Input
        placeholder="Search products…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-48"
      />
      <div className="flex gap-2 items-center">
        <Input
          placeholder="Min $"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="w-20"
          type="number"
          min="0"
        />
        <span className="text-zinc-400">–</span>
        <Input
          placeholder="Max $"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="w-20"
          type="number"
          min="0"
        />
        <Button variant="outline" size="sm" onClick={applyPrice}>
          Apply
        </Button>
      </div>
      <Select value={params.get('sort') ?? 'default'} onValueChange={setSort}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Sort" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="default">Default</SelectItem>
          <SelectItem value="price_asc">Price: Low → High</SelectItem>
          <SelectItem value="price_desc">Price: High → Low</SelectItem>
          <SelectItem value="newest">Newest</SelectItem>
        </SelectContent>
      </Select>
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clear}>
          Clear filters
        </Button>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/products/product-filters.tsx
git commit -m "feat: add ProductFilters component"
```

---

## Task 16: CartItem + CartDrawer Components

**Files:**
- Create: `components/cart/cart-item.tsx`
- Create: `components/cart/cart-drawer.tsx`

- [ ] **Step 1: Create `components/cart/cart-item.tsx`**

```tsx
// components/cart/cart-item.tsx
'use client'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { useUpdateCartItem, useRemoveCartItem } from '@/hooks/use-cart'
import type { CartItem as CartItemType } from '@/lib/types'
import { Minus, Plus, X } from 'lucide-react'

export function CartItem({ item }: { item: CartItemType }) {
  const update = useUpdateCartItem()
  const remove = useRemoveCartItem()

  return (
    <div className="flex gap-3 py-3">
      <div className="relative w-16 h-16 rounded bg-zinc-100 shrink-0 overflow-hidden">
        {item.product.imageUrl && (
          <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
        <p className="text-sm text-zinc-500">${Number(item.product.price).toFixed(2)}</p>
        <div className="flex items-center gap-2 mt-1">
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => update.mutate({ id: item.id, quantity: item.quantity - 1 })}
            disabled={item.quantity <= 1 || update.isPending}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="text-sm w-4 text-center">{item.quantity}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => update.mutate({ id: item.id, quantity: item.quantity + 1 })}
            disabled={update.isPending}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0 text-zinc-400"
        onClick={() => remove.mutate(item.id)}
        disabled={remove.isPending}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/cart/cart-drawer.tsx`**

```tsx
// components/cart/cart-drawer.tsx
'use client'
import Link from 'next/link'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useCartStore } from '@/store/cart-store'
import { useCart, useClearCart } from '@/hooks/use-cart'
import { CartItem } from './cart-item'
import { ShoppingCart } from 'lucide-react'

export function CartDrawer() {
  const { isOpen, closeDrawer } = useCartStore()
  const { data: items = [] } = useCart()
  const clear = useClearCart()

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && closeDrawer()}>
      <SheetContent className="flex flex-col w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Cart ({items.length})</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-zinc-500">
            <ShoppingCart className="h-12 w-12 opacity-20" />
            <p>Your cart is empty</p>
            <Button asChild variant="outline" onClick={closeDrawer}>
              <Link href="/products">Browse products</Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="divide-y">
                {items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </div>
            </ScrollArea>
            <div className="pt-4 space-y-3">
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => clear.mutate()}
                  disabled={clear.isPending}
                  className="shrink-0"
                >
                  Clear
                </Button>
                <Button asChild className="flex-1" onClick={closeDrawer}>
                  <Link href="/cart">View Cart</Link>
                </Button>
                <Button asChild className="flex-1 bg-indigo-600 hover:bg-indigo-700" onClick={closeDrawer}>
                  <Link href="/checkout">Checkout</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
```

Note: `ScrollArea` needs to be installed: `npx shadcn add scroll-area`

- [ ] **Step 3: Install scroll-area**

```bash
npx shadcn add scroll-area
```

- [ ] **Step 4: Commit**

```bash
git add components/cart/cart-item.tsx components/cart/cart-drawer.tsx
git commit -m "feat: add CartItem and CartDrawer components"
```

---

## Task 17: Header

**Files:**
- Create: `components/layout/header.tsx`

- [ ] **Step 1: Create `components/layout/header.tsx`**

```tsx
// components/layout/header.tsx
'use client'
import Link from 'next/link'
import { useAuth } from '@/context/auth'
import { useCartStore } from '@/store/cart-store'
import { useCart } from '@/hooks/use-cart'
import { Button } from '@/components/ui/button'
import { ShoppingCart } from 'lucide-react'

export function Header() {
  const { user, logout } = useAuth()
  const { toggleDrawer } = useCartStore()
  const { data: cartItems = [] } = useCart()
  const cartCount = cartItems.reduce((n, i) => n + i.quantity, 0)

  return (
    <header className="sticky top-0 z-40 bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="font-bold text-lg text-zinc-900 shrink-0">
          SpikeStore
        </Link>
        <nav className="hidden sm:flex items-center gap-6 text-sm text-zinc-600">
          <Link href="/" className="hover:text-zinc-900 transition-colors">Products</Link>
          <Link href="/categories" className="hover:text-zinc-900 transition-colors">Categories</Link>
          {user?.role === 'admin' && (
            <Link href="/admin" className="hover:text-zinc-900 transition-colors font-medium text-indigo-600">
              Admin
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleDrawer}
            className="relative p-2 rounded-md hover:bg-zinc-100 transition-colors"
            aria-label="Open cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </button>
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-zinc-600 hidden sm:block">{user.name ?? user.email}</span>
              <Button variant="ghost" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/header.tsx
git commit -m "feat: add Header with nav, cart icon, and auth state"
```

---

## Task 18: Shop Layout

**Files:**
- Create: `app/(shop)/layout.tsx`

- [ ] **Step 1: Create `app/(shop)/layout.tsx`**

```tsx
// app/(shop)/layout.tsx
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {children}
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/(shop)/layout.tsx
git commit -m "feat: add shop layout with header, footer, and cart drawer"
```

---

## Task 19: Home Page (Product Listing)

**Files:**
- Create: `app/(shop)/page.tsx`

- [ ] **Step 1: Create `app/(shop)/page.tsx`**

```tsx
// app/(shop)/page.tsx
import { Suspense } from 'react'
import { api } from '@/lib/api'
import { ProductGrid } from '@/components/products/product-grid'
import { CategoryBar } from '@/components/products/category-bar'
import { ProductFilters } from '@/components/products/product-filters'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProductFilters as Filters } from '@/lib/types'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const filters = (await searchParams) as Filters
  const { data: products, pagination } = await api.products.list(filters)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 mb-4">Products</h1>
        <Suspense fallback={<div className="h-10 bg-zinc-100 rounded animate-pulse" />}>
          <CategoryBar />
        </Suspense>
      </div>
      <Suspense fallback={<div className="h-12 bg-zinc-100 rounded animate-pulse" />}>
        <ProductFilters />
      </Suspense>
      <ProductGrid products={products} />
      {pagination.pages > 1 && (
        <PaginationControls current={pagination.page} total={pagination.pages} />
      )}
    </div>
  )
}

function PaginationControls({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex justify-center gap-2 pt-4">
      {Array.from({ length: total }, (_, i) => i + 1).map((page) => (
        <a
          key={page}
          href={`?page=${page}`}
          className={`h-9 w-9 rounded-md flex items-center justify-center text-sm border transition-colors ${
            page === current
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'border-zinc-200 hover:border-zinc-400'
          }`}
        >
          {page}
        </a>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Delete the old root `app/page.tsx` since `(shop)/page.tsx` now handles `/`**

The old `app/page.tsx` and `app/(shop)/page.tsx` will conflict. Remove the old one:

```bash
rm /Users/abdullahsalman/Desktop/kratos-ecom/frontend/app/page.tsx
```

- [ ] **Step 3: Verify dev server renders the product listing at `http://localhost:3001`**

Products should appear from the API. Check the network tab — `GET /api/products` should return 200.

- [ ] **Step 4: Commit**

```bash
git add app/\(shop\)/page.tsx
git rm app/page.tsx
git commit -m "feat: add home page as product listing with CategoryBar and filters"
```

---

## Task 20: AddToCartButton

**Files:**
- Create: `components/products/add-to-cart-button.tsx`

- [ ] **Step 1: Create `components/products/add-to-cart-button.tsx`**

```tsx
// components/products/add-to-cart-button.tsx
'use client'
import { Button } from '@/components/ui/button'
import { useAddToCart } from '@/hooks/use-cart'
import { useAuth } from '@/context/auth'
import { useCartStore } from '@/store/cart-store'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ShoppingCart } from 'lucide-react'

export function AddToCartButton({ productId }: { productId: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const addToCart = useAddToCart()
  const { openDrawer } = useCartStore()

  const handleClick = () => {
    if (!user) {
      router.push('/login')
      return
    }
    addToCart.mutate(
      { productId, quantity: 1 },
      {
        onSuccess: () => {
          toast.success('Added to cart')
          openDrawer()
        },
        onError: () => toast.error('Failed to add to cart'),
      }
    )
  }

  return (
    <Button
      onClick={handleClick}
      disabled={addToCart.isPending}
      className="bg-indigo-600 hover:bg-indigo-700 gap-2"
    >
      <ShoppingCart className="h-4 w-4" />
      {addToCart.isPending ? 'Adding…' : 'Add to Cart'}
    </Button>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/products/add-to-cart-button.tsx
git commit -m "feat: add AddToCartButton with auth guard and toast feedback"
```

---

## Task 21: Product Detail Page

**Files:**
- Create: `app/(shop)/products/[id]/page.tsx`

- [ ] **Step 1: Create `app/(shop)/products/[id]/page.tsx`**

```tsx
// app/(shop)/products/[id]/page.tsx
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { AddToCartButton } from '@/components/products/add-to-cart-button'
import { api } from '@/lib/api'

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let product
  try {
    product = await api.products.get(id)
  } catch {
    notFound()
  }

  const inStock = product.stock === null || product.stock > 0

  return (
    <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
      <div className="relative aspect-square rounded-lg overflow-hidden bg-zinc-100">
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-zinc-400">
            No image
          </div>
        )}
      </div>
      <div className="space-y-4">
        <div>
          {product.category && (
            <Badge variant="secondary" className="mb-2">
              {product.category.name}
            </Badge>
          )}
          <h1 className="text-2xl font-bold text-zinc-900">{product.name}</h1>
          <p className="text-3xl font-semibold text-zinc-900 mt-2">
            ${Number(product.price).toFixed(2)}
          </p>
        </div>
        <Separator />
        {product.description && (
          <p className="text-zinc-600 leading-relaxed">{product.description}</p>
        )}
        <div className="flex items-center gap-2">
          <Badge variant={inStock ? 'outline' : 'destructive'}>
            {inStock ? `In stock${product.stock ? ` (${product.stock})` : ''}` : 'Out of stock'}
          </Badge>
        </div>
        {inStock && <AddToCartButton productId={product.id} />}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify navigating to a product detail page works**

Click a product card on the home page. Expect the detail page to render with image, price, and "Add to Cart" button.

- [ ] **Step 3: Commit**

```bash
git add "app/(shop)/products/[id]/page.tsx"
git commit -m "feat: add product detail page"
```

---

## Task 22: Categories Pages

**Files:**
- Create: `app/(shop)/categories/page.tsx`
- Create: `app/(shop)/categories/[slug]/page.tsx`

- [ ] **Step 1: Create `app/(shop)/categories/page.tsx`**

```tsx
// app/(shop)/categories/page.tsx
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { api } from '@/lib/api'

export default async function CategoriesPage() {
  const categories = await api.categories.list()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900">Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <Link key={cat.id} href={`/categories/${cat.slug}`}>
            <Card className="overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative aspect-video bg-zinc-100">
                {cat.imageUrl ? (
                  <Image src={cat.imageUrl} alt={cat.name} fill className="object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-4xl">
                    🗂️
                  </div>
                )}
              </div>
              <CardContent className="p-3">
                <p className="font-medium text-zinc-900">{cat.name}</p>
                {cat.description && (
                  <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2">{cat.description}</p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `app/(shop)/categories/[slug]/page.tsx`**

```tsx
// app/(shop)/categories/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { ProductGrid } from '@/components/products/product-grid'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  let category, products
  try {
    ;[category, { data: products }] = await Promise.all([
      api.categories.get(slug),
      api.products.list({ categorySlug: slug }),
    ])
  } catch {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">{category.name}</h1>
        <Badge variant="secondary" className="mt-1">
          {category.productCount} products
        </Badge>
        {category.description && (
          <p className="text-zinc-500 mt-2">{category.description}</p>
        )}
      </div>
      <ProductGrid products={products} />
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add "app/(shop)/categories/page.tsx" "app/(shop)/categories/[slug]/page.tsx"
git commit -m "feat: add categories listing and category detail pages"
```

---

## Task 23: Login Page

**Files:**
- Create: `app/(auth)/login/page.tsx`

- [ ] **Step 1: Create `app/(auth)/login/page.tsx`**

```tsx
// app/(auth)/login/page.tsx
'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth'
import { api } from '@/lib/api'
import { useState } from 'react'

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
})
type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [error, setError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setError('')
    try {
      const { token, user } = await api.auth.login(data)
      login(token, user)
      router.push('/')
    } catch (e) {
      setError(typeof e === 'string' ? e : 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          <p className="text-sm text-center text-zinc-500 mt-4">
            No account?{' '}
            <Link href="/register" className="text-indigo-600 hover:underline">
              Register
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Test login flow**

Navigate to `http://localhost:3001/login`. Login with `user@spikestore.com` / `User123!`. Expect redirect to `/`. Header should show the user's name.

- [ ] **Step 3: Commit**

```bash
git add "app/(auth)/login/page.tsx"
git commit -m "feat: add login page with RHF + Zod validation"
```

---

## Task 24: Register Page

**Files:**
- Create: `app/(auth)/register/page.tsx`

- [ ] **Step 1: Create `app/(auth)/register/page.tsx`**

```tsx
// app/(auth)/register/page.tsx
'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth'
import { api } from '@/lib/api'
import { useState } from 'react'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})
type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const { login } = useAuth()
  const router = useRouter()
  const [error, setError] = useState('')

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setError('')
    try {
      const { token, user } = await api.auth.register(data)
      login(token, user)
      router.push('/')
    } catch (e) {
      setError(typeof e === 'string' ? e : 'Registration failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...register('name')} />
              {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" {...register('password')} />
              {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
          <p className="text-sm text-center text-zinc-500 mt-4">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add "app/(auth)/register/page.tsx"
git commit -m "feat: add register page with RHF + Zod validation"
```

---

## Task 25: Full Cart Page

**Files:**
- Create: `app/cart/page.tsx`

- [ ] **Step 1: Create `app/cart/page.tsx`**

```tsx
// app/cart/page.tsx
'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/auth'
import { useCart, useClearCart } from '@/hooks/use-cart'
import { CartItem } from '@/components/cart/cart-item'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ShoppingCart } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'

export default function CartPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { data: items = [], isLoading } = useCart()
  const clear = useClearCart()

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [user, authLoading, router])

  if (authLoading || !user) return null

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-zinc-900 mb-6">Your Cart</h1>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-md" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <ShoppingCart className="h-16 w-16 mx-auto text-zinc-300" />
            <p className="text-zinc-500">Your cart is empty</p>
            <Button asChild variant="outline">
              <Link href="/">Browse products</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="divide-y border rounded-lg px-4">
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold">Subtotal: ${subtotal.toFixed(2)}</p>
                <p className="text-sm text-zinc-500">{items.length} item(s)</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => clear.mutate()}
                  disabled={clear.isPending}
                >
                  Clear cart
                </Button>
                <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
                  <Link href="/checkout">Proceed to Checkout</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/cart/page.tsx
git commit -m "feat: add full cart page"
```

---

## Task 26: Checkout Page

**Files:**
- Create: `app/checkout/page.tsx`

- [ ] **Step 1: Create `app/checkout/page.tsx`**

```tsx
// app/checkout/page.tsx
'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/context/auth'
import { useCart } from '@/hooks/use-cart'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import { toast } from 'sonner'
import { useState } from 'react'

const schema = z.object({
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  zip: z.string().min(1, 'ZIP is required'),
  country: z.string().min(1, 'Country is required'),
})
type FormData = z.infer<typeof schema>

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { data: items = [] } = useCart()
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [user, authLoading, router])

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )

  const onSubmit = async (data: FormData) => {
    if (items.length === 0) {
      toast.error('Your cart is empty')
      return
    }
    setSubmitting(true)
    try {
      const order = await api.orders.checkout({ shippingAddress: data })
      toast.success('Order placed!')
      router.push(`/orders/${order.id}`)
    } catch (e) {
      toast.error(typeof e === 'string' ? e : 'Checkout failed')
      setSubmitting(false)
    }
  }

  if (authLoading || !user) return null

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-zinc-900 mb-6">Checkout</h1>
        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader><CardTitle>Shipping address</CardTitle></CardHeader>
            <CardContent>
              <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {(['street', 'city', 'zip', 'country'] as const).map((field) => (
                  <div key={field} className="space-y-1">
                    <Label htmlFor={field} className="capitalize">{field}</Label>
                    <Input id={field} {...register(field)} />
                    {errors[field] && (
                      <p className="text-xs text-red-500">{errors[field]?.message}</p>
                    )}
                  </div>
                ))}
              </form>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Order summary</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="line-clamp-1 flex-1">{item.product.name} × {item.quantity}</span>
                  <span className="shrink-0 ml-4">
                    ${(Number(item.product.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <Button
                type="submit"
                form="checkout-form"
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                disabled={submitting || items.length === 0}
              >
                {submitting ? 'Placing order…' : 'Place order'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/checkout/page.tsx
git commit -m "feat: add checkout page with address form and order summary"
```

---

## Task 27: Orders Pages

**Files:**
- Create: `app/orders/page.tsx`
- Create: `app/orders/[id]/page.tsx`

- [ ] **Step 1: Create `app/orders/page.tsx`**

```tsx
// app/orders/page.tsx
'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/auth'
import { api } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import type { OrderStatus } from '@/lib/types'

const statusColor: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function OrdersPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: api.orders.list,
    enabled: !!user,
  })

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  if (loading || !user) return null

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-zinc-900 mb-6">Order history</h1>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-md" />)}
          </div>
        ) : orders.length === 0 ? (
          <p className="text-zinc-500">No orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="block border rounded-lg px-4 py-3 hover:border-zinc-400 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-zinc-900">#{order.id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-zinc-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">${Number(order.total).toFixed(2)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[order.status]}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 2: Create `app/orders/[id]/page.tsx`**

```tsx
// app/orders/[id]/page.tsx
'use client'
import { use, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/auth'
import { api } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import type { OrderStatus } from '@/lib/types'

const statusColor: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { user, loading } = useAuth()
  const router = useRouter()
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.orders.get(id),
    enabled: !!user && !!id,
  })

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  if (loading || !user) return null

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 space-y-6">
        <h1 className="text-2xl font-bold text-zinc-900">Order detail</h1>
        {isLoading || !order ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 rounded" />)}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <p className="text-sm text-zinc-500">#{order.id.slice(-8).toUpperCase()}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[order.status]}`}>
                {order.status}
              </span>
            </div>
            <div className="text-sm text-zinc-600">
              <p className="font-medium text-zinc-900 mb-1">Shipping address</p>
              <p>{(order.shippingAddress as any).street}</p>
              <p>{(order.shippingAddress as any).city}, {(order.shippingAddress as any).zip}</p>
              <p>{(order.shippingAddress as any).country}</p>
            </div>
            <Separator />
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.product.name} × {item.quantity}</span>
                  <span>${(Number(item.unitPrice) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>${Number(order.total).toFixed(2)}</span>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add app/orders/page.tsx "app/orders/[id]/page.tsx"
git commit -m "feat: add order history and order detail pages"
```

---

## Task 28: Account Page

**Files:**
- Create: `app/account/page.tsx`

- [ ] **Step 1: Create `app/account/page.tsx`**

```tsx
// app/account/page.tsx
'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/auth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'

export default function AccountPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  if (loading || !user) return null

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-zinc-900 mb-6">Account</h1>
        <Card>
          <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Email</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Name</span>
              <span className="font-medium">{user.name ?? '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500">Role</span>
              <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Member since</span>
              <span className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/account/page.tsx
git commit -m "feat: add account page"
```

---

## Task 29: Admin StatsCard Component

**Files:**
- Create: `components/admin/stats-card.tsx`

- [ ] **Step 1: Create `components/admin/stats-card.tsx`**

```tsx
// components/admin/stats-card.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
}

export function StatsCard({ title, value, description }: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-zinc-500">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold text-zinc-900">{value}</p>
        {description && <p className="text-xs text-zinc-500 mt-1">{description}</p>}
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/admin/stats-card.tsx
git commit -m "feat: add StatsCard component"
```

---

## Task 30: Admin Layout

**Files:**
- Create: `app/admin/layout.tsx`

- [ ] **Step 1: Create `app/admin/layout.tsx`**

```tsx
// app/admin/layout.tsx
'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAuth } from '@/context/auth'
import { cn } from '@/lib/utils'

const nav = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/users', label: 'Users' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!loading && user?.role !== 'admin') router.replace('/login')
  }, [user, loading, router])

  if (loading || user?.role !== 'admin') return null

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 shrink-0 bg-zinc-900 text-white flex flex-col">
        <div className="h-14 flex items-center px-4 font-bold text-lg border-b border-zinc-700">
          SpikeStore Admin
        </div>
        <nav className="flex-1 py-4 px-2 space-y-1">
          {nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'block px-3 py-2 rounded-md text-sm transition-colors',
                pathname === href
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-zinc-700 text-xs text-zinc-500">
          {user.email}
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-zinc-50">
        <div className="max-w-6xl mx-auto px-6 py-8">{children}</div>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/layout.tsx
git commit -m "feat: add admin layout with sidebar and role guard"
```

---

## Task 31: Admin Dashboard

**Files:**
- Create: `app/admin/page.tsx`

- [ ] **Step 1: Create `app/admin/page.tsx`**

```tsx
// app/admin/page.tsx
'use client'
import { useAdminStats } from '@/hooks/use-admin'
import { StatsCard } from '@/components/admin/stats-card'
import { Skeleton } from '@/components/ui/skeleton'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminStats()

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Users" value={stats.totalUsers} />
        <StatsCard title="Total Orders" value={stats.totalOrders} />
        <StatsCard title="Total Products" value={stats.totalProducts} />
        <StatsCard
          title="Revenue"
          value={`$${Number(stats.revenue).toFixed(2)}`}
          description="Delivered orders only"
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify by logging in as admin and visiting `/admin`**

Use `admin@spikestore.com` / `Admin123!`. Expect the sidebar + 4 stat cards.

- [ ] **Step 3: Commit**

```bash
git add app/admin/page.tsx
git commit -m "feat: add admin dashboard with stats"
```

---

## Task 32: Admin Orders Page

**Files:**
- Create: `app/admin/orders/page.tsx`

- [ ] **Step 1: Create `app/admin/orders/page.tsx`**

```tsx
// app/admin/orders/page.tsx
'use client'
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/use-admin'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import type { OrderStatus } from '@/lib/types'

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export default function AdminOrdersPage() {
  const { data: orders = [], isLoading } = useAdminOrders()
  const update = useUpdateOrderStatus()

  const changeStatus = (id: string, status: OrderStatus) => {
    update.mutate(
      { id, status },
      {
        onSuccess: () => toast.success('Status updated'),
        onError: () => toast.error('Failed to update status'),
      }
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-zinc-900">Orders</h1>
      {isLoading ? (
        <Skeleton className="h-64 rounded-lg" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-mono text-xs">#{order.id.slice(-8).toUpperCase()}</TableCell>
                <TableCell>{order.userId}</TableCell>
                <TableCell>${Number(order.total).toFixed(2)}</TableCell>
                <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Select
                    value={order.status}
                    onValueChange={(v) => changeStatus(order.id, v as OrderStatus)}
                  >
                    <SelectTrigger className="w-32 h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/orders/page.tsx
git commit -m "feat: add admin orders page with inline status update"
```

---

## Task 33: Admin Products Page

**Files:**
- Create: `app/admin/products/page.tsx`

- [ ] **Step 1: Create `app/admin/products/page.tsx`**

```tsx
// app/admin/products/page.tsx
'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAdminProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/use-admin'
import { useCategories } from '@/hooks/use-categories'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import type { Product } from '@/lib/types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.string().min(1, 'Price is required'),
  stock: z.coerce.number().int().min(0).optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  categoryId: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function AdminProductsPage() {
  const { data: result, isLoading } = useAdminProducts()
  const { data: categories = [] } = useCategories()
  const products = result?.data ?? []
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const remove = useDeleteProduct()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) })

  const openCreate = () => {
    setEditing(null)
    reset({})
    setOpen(true)
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    reset({
      name: p.name,
      description: p.description ?? '',
      price: p.price,
      stock: p.stock ?? 0,
      imageUrl: p.imageUrl ?? '',
      categoryId: p.categoryId ?? '',
    })
    setOpen(true)
  }

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      categoryId: data.categoryId || undefined,
      imageUrl: data.imageUrl || undefined,
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...payload })
        toast.success('Product updated')
      } else {
        await create.mutateAsync(payload)
        toast.success('Product created')
      }
      setOpen(false)
    } catch (e) {
      toast.error(typeof e === 'string' ? e : 'Failed to save product')
    }
  }

  const handleDelete = (id: string) => {
    if (!confirm('Delete this product?')) return
    remove.mutate(id, {
      onSuccess: () => toast.success('Deleted'),
      onError: () => toast.error('Failed to delete'),
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900">Products</h1>
        <Button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700">
          New product
        </Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-64 rounded-lg" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Category</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>${Number(p.price).toFixed(2)}</TableCell>
                <TableCell>{p.stock ?? '∞'}</TableCell>
                <TableCell>{p.category?.name ?? '—'}</TableCell>
                <TableCell className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(p)}>Edit</Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit product' : 'New product'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {([
              ['name', 'Name', 'text'],
              ['price', 'Price', 'text'],
              ['stock', 'Stock', 'number'],
              ['imageUrl', 'Image URL', 'url'],
              ['description', 'Description', 'text'],
            ] as const).map(([field, lbl, type]) => (
              <div key={field} className="space-y-1">
                <Label htmlFor={field}>{lbl}</Label>
                <Input id={field} type={type} {...register(field as keyof FormData)} />
                {errors[field as keyof FormData] && (
                  <p className="text-xs text-red-500">{errors[field as keyof FormData]?.message as string}</p>
                )}
              </div>
            ))}
            <div className="space-y-1">
              <Label>Category</Label>
              <Select
                onValueChange={(v) => setValue('categoryId', v)}
                defaultValue={editing?.categoryId ?? ''}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/products/page.tsx
git commit -m "feat: add admin products CRUD page"
```

---

## Task 34: Admin Categories Page

**Files:**
- Create: `app/admin/categories/page.tsx`

- [ ] **Step 1: Create `app/admin/categories/page.tsx`**

```tsx
// app/admin/categories/page.tsx
'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAdminCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/use-admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import type { Category } from '@/lib/types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, hyphens only'),
  description: z.string().optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
})
type FormData = z.infer<typeof schema>

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useAdminCategories()
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const remove = useDeleteCategory()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<(Category & { productCount: number }) | null>(null)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormData>({ resolver: zodResolver(schema) })

  const openCreate = () => { setEditing(null); reset({}); setOpen(true) }
  const openEdit = (c: Category & { productCount: number }) => {
    setEditing(c)
    reset({ name: c.name, slug: c.slug, description: c.description ?? '', imageUrl: c.imageUrl ?? '' })
    setOpen(true)
  }

  const onSubmit = async (data: FormData) => {
    const payload = { ...data, imageUrl: data.imageUrl || undefined }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...payload })
        toast.success('Category updated')
      } else {
        await create.mutateAsync(payload)
        toast.success('Category created')
      }
      setOpen(false)
    } catch (e) {
      toast.error(typeof e === 'string' ? e : 'Failed to save category')
    }
  }

  const handleDelete = (id: string) => {
    if (!confirm('Delete this category?')) return
    remove.mutate(id, {
      onSuccess: () => toast.success('Deleted'),
      onError: (e) => toast.error(typeof e === 'string' ? e : 'Cannot delete — products may exist'),
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900">Categories</h1>
        <Button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700">New category</Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-48 rounded-lg" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Products</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="font-mono text-sm">{c.slug}</TableCell>
                <TableCell>{c.productCount}</TableCell>
                <TableCell className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(c)}>Edit</Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(c.id)}>Delete</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit category' : 'New category'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {([
              ['name', 'Name'],
              ['slug', 'Slug'],
              ['description', 'Description'],
              ['imageUrl', 'Image URL'],
            ] as const).map(([field, lbl]) => (
              <div key={field} className="space-y-1">
                <Label htmlFor={field}>{lbl}</Label>
                <Input id={field} {...register(field)} />
                {errors[field] && <p className="text-xs text-red-500">{errors[field]?.message}</p>}
              </div>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/categories/page.tsx
git commit -m "feat: add admin categories CRUD page"
```

---

## Task 35: Admin Users Page

**Files:**
- Create: `app/admin/users/page.tsx`

- [ ] **Step 1: Create `app/admin/users/page.tsx`**

```tsx
// app/admin/users/page.tsx
'use client'
import { useAdminUsers } from '@/hooks/use-admin'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'

export default function AdminUsersPage() {
  const { data: users = [], isLoading } = useAdminUsers()

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-zinc-900">Users</h1>
      {isLoading ? (
        <Skeleton className="h-48 rounded-lg" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.email}</TableCell>
                <TableCell>{u.name ?? '—'}</TableCell>
                <TableCell>
                  <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role}</Badge>
                </TableCell>
                <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/users/page.tsx
git commit -m "feat: add admin users read-only page"
```

---

## Self-Review

**Spec coverage check:**

| Requirement | Task(s) |
|---|---|
| Product listing with CategoryBar + filters at `/` | Tasks 13, 14, 15, 19 |
| Product detail page | Task 21 |
| Categories listing + category page | Task 22 |
| Login / Register with RHF + Zod | Tasks 23, 24 |
| CartDrawer (Sheet) in header | Tasks 16, 17 |
| Full `/cart` page | Task 25 |
| Checkout with address form | Task 26 |
| Order history + detail | Task 27 |
| Account page | Task 28 |
| Admin dashboard (stats) | Tasks 29, 31 |
| Admin orders + status update | Task 32 |
| Admin products CRUD | Task 33 |
| Admin categories CRUD | Task 34 |
| Admin users (read-only) | Task 35 |
| Axios with auth interceptors | Task 3 |
| Zustand cart drawer state | Task 7 |
| React Query for all server data | Tasks 10, 11, 12 |
| JWT localStorage + AuthProvider | Task 6 |
| Redirect to `/login` when unauthenticated | Tasks 25–28, 30 |
| Toast feedback (sonner) | Tasks 20, 26, 32–34 |
| Skeleton loading states | Tasks 25, 27, 31–35 |

**No gaps found.**
