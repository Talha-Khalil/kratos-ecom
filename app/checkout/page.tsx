'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/context/auth'
import { useCart } from '@/hooks/use-cart'
import { api } from '@/lib/api'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import { toast } from 'sonner'
import { Loader2, MapPin } from 'lucide-react'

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

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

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

  const fields = [
    { name: 'street' as const, label: 'Street address', placeholder: '123 Main Street' },
    { name: 'city' as const, label: 'City', placeholder: 'New York' },
    { name: 'zip' as const, label: 'ZIP / Postal code', placeholder: '10001' },
    { name: 'country' as const, label: 'Country', placeholder: 'United States' },
  ]

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <div className="animate-slide-up">
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground mb-8">
            Checkout
          </h1>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-3 animate-slide-up stagger-1">
            <div className="rounded-2xl border border-border/60 bg-card p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <MapPin className="h-3.5 w-3.5 text-primary-foreground" />
                </div>
                <h2 className="font-[family-name:var(--font-syne)] font-bold text-base text-foreground">
                  Shipping address
                </h2>
              </div>
              <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {fields.map(({ name, label, placeholder }) => (
                  <div key={name} className="space-y-1.5">
                    <Label htmlFor={name} className="text-sm font-medium">{label}</Label>
                    <Input
                      id={name}
                      placeholder={placeholder}
                      className="h-10"
                      {...register(name)}
                    />
                    {errors[name] && (
                      <p className="text-xs text-destructive">{errors[name]?.message}</p>
                    )}
                  </div>
                ))}
              </form>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-2 animate-slide-up stagger-2">
            <div className="rounded-2xl border border-border/60 bg-card p-5 space-y-4 sticky top-20">
              <h2 className="font-[family-name:var(--font-syne)] font-bold text-base text-foreground">
                Order summary
              </h2>
              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">Cart is empty</p>
              ) : (
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm text-muted-foreground">
                      <span className="line-clamp-1 flex-1">{item.product.name} × {item.quantity}</span>
                      <span className="shrink-0 ml-3 tabular-nums">
                        ${(Number(item.product.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <Separator />
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-[family-name:var(--font-syne)] font-bold text-2xl text-foreground tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <Button
                type="submit"
                form="checkout-form"
                className="w-full font-semibold gap-2"
                disabled={submitting || items.length === 0}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Placing order…
                  </>
                ) : (
                  'Place order'
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
