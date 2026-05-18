'use client'
import { Button } from '@/components/ui/button'
import { useAddToCart } from '@/hooks/use-cart'
import { useAuth } from '@/context/auth'
import { useCartStore } from '@/store/cart-store'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ShoppingCart, Loader2 } from 'lucide-react'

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
      size="lg"
      className="gap-2 font-semibold"
    >
      {addToCart.isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <ShoppingCart className="h-4 w-4" />
      )}
      {addToCart.isPending ? 'Adding…' : 'Add to Cart'}
    </Button>
  )
}
