'use client'
import Link from 'next/link'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useCartStore } from '@/store/cart-store'
import { useCart, useClearCart } from '@/hooks/use-cart'
import { CartItem } from './cart-item'
import { ShoppingCart, ArrowRight } from 'lucide-react'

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
      <SheetContent className="flex flex-col w-full sm:max-w-sm p-0">
        <SheetHeader className="px-5 pt-5 pb-3">
          <SheetTitle className="font-[family-name:var(--font-syne)] font-bold text-lg flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Cart
            {items.length > 0 && (
              <span className="ml-auto text-sm font-normal text-muted-foreground">
                {items.length} item{items.length !== 1 ? 's' : ''}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        <Separator />

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-5">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <ShoppingCart className="h-7 w-7 text-muted-foreground/60" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground">Your cart is empty</p>
              <p className="text-sm text-muted-foreground mt-1">Add something great to get started</p>
            </div>
            <Button variant="outline" onClick={closeDrawer} asChild>
              <Link href="/">Browse products</Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-5">
              <div className="divide-y divide-border/60">
                {items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </div>
            </ScrollArea>

            <div className="px-5 pb-5 pt-3 space-y-3 border-t border-border/60 bg-muted/20">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="font-[family-name:var(--font-syne)] font-bold text-xl text-foreground">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => clear.mutate()}
                  disabled={clear.isPending}
                  className="text-xs"
                >
                  Clear all
                </Button>
                <Button variant="outline" asChild className="flex-1 text-xs" onClick={closeDrawer}>
                  <Link href="/cart">View Cart</Link>
                </Button>
                <Button asChild className="flex-1 gap-1.5 text-xs font-semibold" onClick={closeDrawer}>
                  <Link href="/checkout">
                    Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
