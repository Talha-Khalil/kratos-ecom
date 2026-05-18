import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ProductGrid } from '@/components/products/product-grid'
import { api } from '@/lib/api'
import { ArrowLeft } from 'lucide-react'

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  let category, products
  try {
    ;[category, { data: products }] = await Promise.all([
      api.categories.get(slug),
      api.products.list({ categorySlug: slug }),
    ])
  } catch {
    notFound()
  }

  return (
    <div className="space-y-8">
      <div className="animate-slide-up">
        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          All categories
        </Link>
        <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground">
          {category.name}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {category.productCount} product{category.productCount !== 1 ? 's' : ''}
          {category.description && ` · ${category.description}`}
        </p>
      </div>
      <ProductGrid products={products} />
    </div>
  )
}
