'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'
import { LogOut, Package, User as UserIcon } from 'lucide-react'

export default function AccountPage() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  if (loading || !user) return null

  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-xl mx-auto w-full px-4 py-10">
        <div className="animate-slide-up">
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground mb-8">
            Account
          </h1>
        </div>

        <div className="space-y-4 animate-slide-up stagger-1">
          {/* Profile card */}
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            <div className="p-5 flex items-center gap-4 bg-muted/30">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <UserIcon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-[family-name:var(--font-syne)] font-bold text-lg text-foreground leading-tight">
                  {user.name ?? 'Anonymous'}
                </p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <Badge
                variant={user.role === 'admin' ? 'default' : 'secondary'}
                className="ml-auto capitalize"
              >
                {user.role}
              </Badge>
            </div>
            <Separator />
            <div className="px-5 py-4 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Member since</span>
                <span className="font-medium text-foreground">
                  {new Date(user.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">User ID</span>
                <span className="font-mono text-xs text-muted-foreground">{user.id.slice(-12)}</span>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="rounded-2xl border border-border/60 bg-card p-4 space-y-1">
            <Link
              href="/orders"
              className="flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-muted/60 transition-colors"
            >
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Order history</span>
            </Link>
          </div>

          <Button
            variant="outline"
            className="w-full gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
            onClick={() => { logout(); router.push('/') }}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </main>
      <Footer />
    </>
  )
}
