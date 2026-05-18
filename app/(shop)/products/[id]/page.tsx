import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { AddToCartButton } from '@/components/products/add-to-cart-button'
import { api } from '@/lib/api'
import { ArrowLeft } from 'lucide-react'

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let product
  try {
    product = await api.products.get(id)
  } catch {
    notFound()
  }

  const inStock = product.stock === null || product.stock > 0

  return (
    <div className="animate-fade-in">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 group"
      >
        <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to products
      </Link>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border/60 animate-slide-up">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl opacity-20">◈</span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-5 animate-slide-up stagger-1">
          {product.category && (
            <Link href={`/categories/${product.category.slug}`}>
              <Badge
                variant="secondary"
                className="hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer text-xs uppercase tracking-widest font-semibold"
              >
                {product.category.name}
              </Badge>
            </Link>
          )}

          <div>
            <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl lg:text-4xl tracking-tight text-foreground leading-tight">
              {product.name}
            </h1>
            <p className="font-[family-name:var(--font-syne)] font-bold text-4xl text-primary mt-3 tabular-nums">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>

          <Separator />

          {product.description && (
            <p className="text-muted-foreground leading-relaxed text-sm">
              {product.description}
            </p>
          )}

          <div className="flex items-center gap-3">
            <div
              className={`w-2 h-2 rounded-full ${inStock ? 'bg-green-500' : 'bg-destructive'}`}
            />
            <span className="text-sm font-medium text-foreground">
              {inStock
                ? product.stock
                  ? `${product.stock} in stock`
                  : 'In stock'
                : 'Out of stock'}
            </span>
            {inStock && product.stock !== null && product.stock <= 5 && (
              <Badge variant="destructive" className="text-xs">Low stock</Badge>
            )}
          </div>

          {inStock && (
            <div className="pt-2">
              <AddToCartButton productId={product.id} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
