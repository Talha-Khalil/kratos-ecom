import Link from 'next/link'
import Image from 'next/image'
import { api } from '@/lib/api'
import { ArrowRight } from 'lucide-react'

export default async function CategoriesPage() {
  const categories = await api.categories.list()

  return (
    <div className="space-y-8">
      <div className="animate-slide-up">
        <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-3xl tracking-tight text-foreground">
          Categories
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {categories.length} collection{categories.length !== 1 ? 's' : ''} to explore
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat, i) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className={`group block animate-slide-up stagger-${Math.min(i + 1, 6)}`}
          >
            <div className="rounded-2xl overflow-hidden border border-border/60 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
              <div className="relative h-40 bg-muted overflow-hidden">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                    <span className="text-5xl font-[family-name:var(--font-syne)] font-extrabold text-primary/20 uppercase">
                      {cat.name.slice(0, 2)}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-[family-name:var(--font-syne)] font-bold text-base text-foreground">
                    {cat.name}
                  </p>
                  {cat.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {cat.description}
                    </p>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
