'use client'
import { use, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/auth'
import { api } from '@/lib/api'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import { ArrowLeft, MapPin, Package } from 'lucide-react'
import type { OrderStatus } from '@/lib/types'

const statusStyles: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped: 'bg-violet-50 text-violet-700 border-violet-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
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

  const addr = order?.shippingAddress as { street: string; city: string; zip: string; country: string } | undefined

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10 space-y-8">
        <div className="animate-slide-up">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            All orders
          </Link>
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground">
            Order detail
          </h1>
        </div>

        {isLoading || !order ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 animate-slide-up stagger-1">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-foreground">#{order.id.slice(-8).toUpperCase()}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </p>
              </div>
              <span className={`ml-auto text-[11px] px-2.5 py-1 rounded-full border font-semibold capitalize ${statusStyles[order.status]}`}>
                {order.status}
              </span>
            </div>

            {addr && (
              <div className="rounded-xl border border-border/60 bg-card p-4 animate-slide-up stagger-2">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  <p className="text-sm font-semibold text-foreground">Shipping address</p>
                </div>
                <p className="text-sm text-muted-foreground">{addr.street}</p>
                <p className="text-sm text-muted-foreground">{addr.city}, {addr.zip}</p>
                <p className="text-sm text-muted-foreground">{addr.country}</p>
              </div>
            )}

            <div className="rounded-xl border border-border/60 bg-card p-4 space-y-3 animate-slide-up stagger-3">
              <p className="text-sm font-semibold text-foreground mb-3">Items</p>
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {item.product.name}
                    <span className="text-muted-foreground/60 ml-1">× {item.quantity}</span>
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">
                    ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-[family-name:var(--font-syne)] font-bold text-2xl text-foreground tabular-nums">
                  ${Number(order.total).toFixed(2)}
                </span>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  )
}
