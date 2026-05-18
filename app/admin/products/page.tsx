'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAdminProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks/use-admin'
import { useCategories } from '@/hooks/use-categories'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Pencil, Trash2, Plus } from 'lucide-react'
import type { Product } from '@/lib/types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.string().min(1, 'Price is required'),
  stock: z.string().optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  categoryId: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function AdminProductsPage() {
  const { data: result, isLoading } = useAdminProducts()
  const { data: categories = [] } = useCategories()
  const products = result?.data ?? []
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const remove = useDeleteProduct()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  const {
    register, handleSubmit, reset, setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const openCreate = () => { setEditing(null); reset({}); setOpen(true) }
  const openEdit = (p: Product) => {
    setEditing(p)
    reset({
      name: p.name,
      description: p.description ?? '',
      price: p.price,
      stock: p.stock != null ? String(p.stock) : '',
      imageUrl: p.imageUrl ?? '',
      categoryId: p.categoryId ?? '',
    })
    setOpen(true)
  }

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      stock: data.stock ? parseInt(data.stock, 10) : undefined,
      categoryId: data.categoryId || undefined,
      imageUrl: data.imageUrl || undefined,
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...payload })
        toast.success('Product updated')
      } else {
        await create.mutateAsync(payload)
        toast.success('Product created')
      }
      setOpen(false)
    } catch (e) {
      toast.error(typeof e === 'string' ? e : 'Failed to save product')
    }
  }

  const handleDelete = (id: string) => {
    if (!confirm('Delete this product?')) return
    remove.mutate(id, {
      onSuccess: () => toast.success('Deleted'),
      onError: () => toast.error('Failed to delete'),
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-slide-up">
        <div>
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-2xl tracking-tight text-white">
            Products
          </h1>
          <p className="text-sm text-white/40 mt-1">{products.length} products</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5 text-xs font-semibold">
          <Plus className="h-3.5 w-3.5" />
          New product
        </Button>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] overflow-hidden animate-slide-up stagger-1">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 bg-white/5 rounded" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/[0.08] hover:bg-transparent">
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Name</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Price</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Stock</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Category</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id} className="border-white/[0.06] hover:bg-white/[0.03]">
                  <TableCell className="font-medium text-sm text-white">{p.name}</TableCell>
                  <TableCell className="font-[family-name:var(--font-syne)] font-bold text-white tabular-nums">
                    ${Number(p.price).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-white/60 text-sm">{p.stock ?? '∞'}</TableCell>
                  <TableCell className="text-white/50 text-sm">{p.category?.name ?? '—'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-white/40 hover:text-white hover:bg-white/10"
                        onClick={() => openEdit(p)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-white/40 hover:text-red-400 hover:bg-red-400/10"
                        onClick={() => handleDelete(p.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-syne)] font-bold">
              {editing ? 'Edit product' : 'New product'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            {([
              ['name', 'Name', 'text', 'Product name'],
              ['price', 'Price', 'text', '0.00'],
              ['stock', 'Stock', 'number', '0'],
              ['imageUrl', 'Image URL', 'url', 'https://…'],
              ['description', 'Description', 'text', 'Optional description'],
            ] as const).map(([field, lbl, type, ph]) => (
              <div key={field} className="space-y-1.5">
                <Label className="text-sm font-medium">{lbl}</Label>
                <Input
                  type={type}
                  placeholder={ph}
                  className="h-9"
                  {...register(field as keyof FormData)}
                />
                {errors[field as keyof FormData] && (
                  <p className="text-xs text-destructive">
                    {errors[field as keyof FormData]?.message as string}
                  </p>
                )}
              </div>
            ))}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Category</Label>
              <Select
                onValueChange={(v) => setValue('categoryId', v)}
                defaultValue={editing?.categoryId ?? ''}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm" className="font-semibold" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
