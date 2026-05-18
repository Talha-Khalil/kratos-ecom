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
