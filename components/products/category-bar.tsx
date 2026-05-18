'use client'
import { useCategories } from '@/hooks/use-categories'
import { useRouter, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

export function CategoryBar() {
  const { data: categories = [] } = useCategories()
  const params = useSearchParams()
  const router = useRouter()
  const active = params.get('categorySlug')

  const set = (slug: string | null) => {
    const next = new URLSearchParams(params.toString())
    if (slug) next.set('categorySlug', slug)
    else next.delete('categorySlug')
    next.delete('page')
    router.push(`/?${next}`)
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      <button
        onClick={() => set(null)}
        className={cn(
          'shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-200',
          !active
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
        )}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => set(cat.slug)}
          className={cn(
            'shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-200',
            active === cat.slug
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
          )}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}
