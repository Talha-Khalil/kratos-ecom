'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/auth'
import { api } from '@/lib/api'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import { ArrowRight, Package } from 'lucide-react'
import type { OrderStatus } from '@/lib/types'

const statusStyles: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped: 'bg-violet-50 text-violet-700 border-violet-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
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
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <div className="animate-slide-up">
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground mb-8">
            Order history
          </h1>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24 animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-5">
              <Package className="h-9 w-9 text-muted-foreground/50" />
            </div>
            <h2 className="font-[family-name:var(--font-syne)] font-bold text-xl text-foreground mb-2">
              No orders yet
            </h2>
            <p className="text-muted-foreground text-sm">
              Your orders will appear here once placed.
            </p>
          </div>
        ) : (
          <div className="space-y-3 animate-slide-up stagger-1">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="group flex items-center justify-between rounded-xl border border-border/60 bg-card px-5 py-4 hover:border-primary/30 hover:shadow-sm transition-all duration-200"
              >
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">
                      #{order.id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold capitalize ${statusStyles[order.status]}`}>
                    {order.status}
                  </span>
                  <span className="font-[family-name:var(--font-syne)] font-bold text-base tabular-nums text-foreground">
                    ${Number(order.total).toFixed(2)}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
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
