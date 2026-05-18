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
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import { ShoppingCart, ArrowRight, Trash2 } from 'lucide-react'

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
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        <div className="animate-slide-up">
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground mb-8">
            Your Cart
          </h1>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24 animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-5">
              <ShoppingCart className="h-9 w-9 text-muted-foreground/50" />
            </div>
            <h2 className="font-[family-name:var(--font-syne)] font-bold text-xl text-foreground mb-2">
              Cart is empty
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              Looks like you haven't added anything yet.
            </p>
            <Button asChild variant="outline">
              <Link href="/">Browse products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8 animate-slide-up stagger-1">
            {/* Items */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-border/60 bg-card divide-y divide-border/60 overflow-hidden">
                {items.map((item) => (
                  <div key={item.id} className="px-5">
                    <CartItem item={item} />
                  </div>
                ))}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clear.mutate()}
                disabled={clear.isPending}
                className="mt-3 text-xs text-muted-foreground gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear cart
              </Button>
            </div>

            {/* Summary */}
            <div className="animate-slide-up stagger-2">
              <div className="rounded-2xl border border-border/60 bg-card p-5 space-y-4 sticky top-20">
                <h2 className="font-[family-name:var(--font-syne)] font-bold text-base text-foreground">
                  Order summary
                </h2>
                <div className="space-y-2 text-sm">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-muted-foreground">
                      <span className="line-clamp-1 flex-1">{item.product.name} × {item.quantity}</span>
                      <span className="shrink-0 ml-3 tabular-nums">
                        ${(Number(item.product.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <Separator />
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="font-[family-name:var(--font-syne)] font-bold text-2xl text-foreground tabular-nums">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <Button asChild className="w-full gap-2 font-semibold">
                  <Link href="/checkout">
                    Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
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
