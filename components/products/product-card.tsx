import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import type { Product } from '@/lib/types'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const inStock = product.stock === null || product.stock > 0

  return (
    <Link
      href={`/products/${product.id}`}
      className={`group block animate-slide-up stagger-${Math.min(index + 1, 6)}`}
    >
      <div className="rounded-xl overflow-hidden border border-border/60 bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
        {/* Image */}
        <div className="relative aspect-square bg-muted overflow-hidden">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-border/60 flex items-center justify-center">
                <span className="text-2xl opacity-40">◈</span>
              </div>
            </div>
          )}
          {!inStock && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center backdrop-blur-sm">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Sold out</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3.5">
          {product.category && (
            <p className="text-[10px] font-semibold uppercase tracking-widest text-primary/80 mb-1">
              {product.category.name}
            </p>
          )}
          <p className="font-semibold text-sm text-foreground line-clamp-2 leading-snug mb-2">
            {product.name}
          </p>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display font-bold text-lg text-foreground inline-flex items-baseline gap-px">
              <span className="text-sm font-bold leading-none">$</span>
              <span className="tabular-nums lining-nums">{Number(product.price).toFixed(2)}</span>
            </span>
            {inStock && product.stock !== null && product.stock <= 5 && (
              <Badge variant="destructive" className="text-[10px] py-0">
                Only {product.stock} left
              </Badge>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
