'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search, SlidersHorizontal, X } from 'lucide-react'

export function ProductFilters() {
  const params = useSearchParams()
  const router = useRouter()

  const [search, setSearch] = useState(params.get('search') ?? '')
  const [minPrice, setMinPrice] = useState(params.get('minPrice') ?? '')
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') ?? '')

  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(params.toString())
      if (search) next.set('search', search)
      else next.delete('search')
      next.delete('page')
      router.push(`/?${next}`)
    }, 350)
    return () => clearTimeout(t)
  }, [search]) // eslint-disable-line react-hooks/exhaustive-deps

  const setSort = (sort: string) => {
    const next = new URLSearchParams(params.toString())
    if (sort === 'default') next.delete('sort')
    else next.set('sort', sort)
    next.delete('page')
    router.push(`/?${next}`)
  }

  const applyPrice = () => {
    const next = new URLSearchParams(params.toString())
    if (minPrice) next.set('minPrice', minPrice)
    else next.delete('minPrice')
    if (maxPrice) next.set('maxPrice', maxPrice)
    else next.delete('maxPrice')
    next.delete('page')
    router.push(`/?${next}`)
  }

  const clear = () => {
    setSearch('')
    setMinPrice('')
    setMaxPrice('')
    router.push('/')
  }

  const hasFilters =
    params.has('search') ||
    params.has('minPrice') ||
    params.has('maxPrice') ||
    params.has('sort') ||
    params.has('categorySlug')

  return (
    <div className="flex flex-wrap gap-2.5 items-end">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 w-52 h-8 text-sm bg-muted/40 border-border/60 focus:bg-background"
        />
      </div>

      <div className="flex items-center gap-1.5">
        <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <Input
          placeholder="Min"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="w-20 h-8 text-sm bg-muted/40 border-border/60"
          type="number"
          min="0"
        />
        <span className="text-muted-foreground text-xs">–</span>
        <Input
          placeholder="Max"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="w-20 h-8 text-sm bg-muted/40 border-border/60"
          type="number"
          min="0"
        />
        <Button variant="outline" size="sm" onClick={applyPrice} className="h-8 text-xs">
          Apply
        </Button>
      </div>

      <Select value={params.get('sort') ?? 'default'} onValueChange={setSort}>
        <SelectTrigger className="w-40 h-8 text-sm bg-muted/40 border-border/60">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="default">Default</SelectItem>
          <SelectItem value="price_asc">Price: Low → High</SelectItem>
          <SelectItem value="price_desc">Price: High → Low</SelectItem>
          <SelectItem value="newest">Newest</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clear}
          className="h-8 text-xs text-muted-foreground gap-1"
        >
          <X className="h-3 w-3" />
          Clear
        </Button>
      )}
    </div>
  )
}
