import { Suspense } from 'react'
import { api } from '@/lib/api'
import { ProductGrid } from '@/components/products/product-grid'
import { CategoryBar } from '@/components/products/category-bar'
import { ProductFilters } from '@/components/products/product-filters'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProductFilters as Filters } from '@/lib/types'

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const filters = (await searchParams) as Filters
  const { data: products, pagination } = await api.products.list(filters)

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="animate-slide-up">
        <div className="flex items-baseline justify-between mb-5">
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground">
            Products
          </h1>
          <span className="text-sm text-muted-foreground tabular-nums">
            {pagination.total} item{pagination.total !== 1 ? 's' : ''}
          </span>
        </div>
        <Suspense
          fallback={
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-8 w-24 rounded-full" />
              ))}
            </div>
          }
        >
          <CategoryBar />
        </Suspense>
      </div>

      {/* Filters */}
      <div className="animate-slide-up stagger-1">
        <Suspense fallback={<Skeleton className="h-8 w-full max-w-lg rounded-md" />}>
          <ProductFilters />
        </Suspense>
      </div>

      {/* Grid */}
      <div className="animate-slide-up stagger-2">
        <ProductGrid products={products} />
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 pt-4 animate-fade-in">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
            <a
              key={page}
              href={`?page=${page}`}
              className={`h-9 w-9 rounded-lg flex items-center justify-center text-sm font-semibold border transition-all duration-150 ${
                page === pagination.page
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {page}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
