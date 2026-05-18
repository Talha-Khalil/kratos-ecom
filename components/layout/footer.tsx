import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <p className="font-[family-name:var(--font-syne)] font-bold text-lg tracking-tight text-foreground">
            SpikeStore
          </p>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            Premium products, sharp prices.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Shop</p>
          <nav className="flex flex-col gap-2">
            <Link href="/" className="text-sm text-foreground/70 hover:text-foreground transition-colors">Products</Link>
            <Link href="/categories" className="text-sm text-foreground/70 hover:text-foreground transition-colors">Categories</Link>
            <Link href="/cart" className="text-sm text-foreground/70 hover:text-foreground transition-colors">Cart</Link>
          </nav>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Account</p>
          <nav className="flex flex-col gap-2">
            <Link href="/login" className="text-sm text-foreground/70 hover:text-foreground transition-colors">Sign in</Link>
            <Link href="/register" className="text-sm text-foreground/70 hover:text-foreground transition-colors">Register</Link>
            <Link href="/orders" className="text-sm text-foreground/70 hover:text-foreground transition-colors">Orders</Link>
          </nav>
        </div>
      </div>
      <div className="border-t border-border/40 max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} SpikeStore. All rights reserved.</p>
      </div>
    </footer>
  )
}
