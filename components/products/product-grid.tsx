import { ProductCard } from './product-card'
import type { Product } from '@/lib/types'

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-24 animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
          <span className="text-2xl opacity-40">◈</span>
        </div>
        <p className="text-muted-foreground font-medium">No products found.</p>
        <p className="text-sm text-muted-foreground/70 mt-1">Try adjusting your filters.</p>
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} />
      ))}
    </div>
  )
}
