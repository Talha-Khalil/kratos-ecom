'use client'
import Link from 'next/link'
import { useAuth } from '@/context/auth'
import { useCartStore } from '@/store/cart-store'
import { useCart } from '@/hooks/use-cart'
import { Button } from '@/components/ui/button'
import { ShoppingCart, User, LayoutDashboard } from 'lucide-react'

export function Header() {
  const { user, logout } = useAuth()
  const { toggleDrawer } = useCartStore()
  const { data: cartItems = [] } = useCart()
  const cartCount = cartItems.reduce((n, i) => n + i.quantity, 0)

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border/60">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="font-[family-name:var(--font-syne)] font-extrabold text-xl tracking-tight text-foreground shrink-0 hover:text-primary transition-colors"
        >
          Spike<span className="text-primary">Store</span>
        </Link>

        {/* Nav */}
        <nav className="hidden sm:flex items-center gap-1">
          <Link
            href="/"
            className="px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all"
          >
            Products
          </Link>
          <Link
            href="/categories"
            className="px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all"
          >
            Categories
          </Link>
          {user?.role === 'admin' && (
            <Link
              href="/admin"
              className="px-3 py-1.5 rounded-md text-sm font-semibold text-primary hover:bg-primary/10 transition-all flex items-center gap-1.5"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1.5">
          {/* Cart button */}
          <button
            onClick={toggleDrawer}
            className="relative h-9 w-9 rounded-md hover:bg-muted/60 flex items-center justify-center transition-colors"
            aria-label="Open cart"
          >
            <ShoppingCart className="h-4.5 w-4.5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center tabular-nums">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2 ml-1">
              <Link
                href="/account"
                className="hidden sm:flex items-center gap-1.5 h-9 px-3 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all"
              >
                <User className="h-3.5 w-3.5" />
                {user.name?.split(' ')[0] ?? user.email.split('@')[0]}
              </Link>
              <Button variant="ghost" size="sm" onClick={logout} className="text-xs h-8">
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 ml-1">
              <Button asChild variant="ghost" size="sm" className="text-xs h-8">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm" className="text-xs h-8 font-semibold">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
