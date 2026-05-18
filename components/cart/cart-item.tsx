'use client'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { useUpdateCartItem, useRemoveCartItem } from '@/hooks/use-cart'
import type { CartItem as CartItemType } from '@/lib/types'
import { Minus, Plus, X } from 'lucide-react'

export function CartItem({ item }: { item: CartItemType }) {
  const update = useUpdateCartItem()
  const remove = useRemoveCartItem()

  return (
    <div className="flex gap-3 py-3.5 group/item">
      <div className="relative w-16 h-16 rounded-lg bg-muted shrink-0 overflow-hidden border border-border/60">
        {item.product.imageUrl && (
          <Image
            src={item.product.imageUrl}
            alt={item.product.name}
            fill
            className="object-cover"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold line-clamp-1 text-foreground">{item.product.name}</p>
        <p className="text-sm text-muted-foreground mt-0.5">
          ${Number(item.product.price).toFixed(2)}
        </p>
        <div className="flex items-center gap-2 mt-2">
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6 rounded-full"
            onClick={() => update.mutate({ id: item.id, quantity: item.quantity - 1 })}
            disabled={item.quantity <= 1 || update.isPending}
          >
            <Minus className="h-2.5 w-2.5" />
          </Button>
          <span className="text-sm font-semibold w-4 text-center tabular-nums">{item.quantity}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6 rounded-full"
            onClick={() => update.mutate({ id: item.id, quantity: item.quantity + 1 })}
            disabled={update.isPending}
          >
            <Plus className="h-2.5 w-2.5" />
          </Button>
        </div>
      </div>
      <div className="flex flex-col items-end justify-between">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-opacity"
          onClick={() => remove.mutate(item.id)}
          disabled={remove.isPending}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
        <p className="text-sm font-[family-name:var(--font-syne)] font-bold text-foreground tabular-nums">
          ${(Number(item.product.price) * item.quantity).toFixed(2)}
        </p>
      </div>
    </div>
  )
}
