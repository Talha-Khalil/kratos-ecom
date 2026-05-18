import { Header } from '@/components/layout/header'
import { CartDrawer } from '@/components/cart/cart-drawer'
import Footer from '@/components/layout/footer'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {children}
      </main>
      <Footer />
    </>
  )
}
