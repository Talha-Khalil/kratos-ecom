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
