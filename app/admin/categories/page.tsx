'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAdminCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/use-admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Pencil, Trash2, Plus } from 'lucide-react'
import type { Category } from '@/lib/types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, hyphens only'),
  description: z.string().optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
})
type FormData = z.infer<typeof schema>

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useAdminCategories()
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const remove = useDeleteCategory()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<(Category & { productCount: number }) | null>(null)

  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const openCreate = () => { setEditing(null); reset({}); setOpen(true) }
  const openEdit = (c: Category & { productCount: number }) => {
    setEditing(c)
    reset({ name: c.name, slug: c.slug, description: c.description ?? '', imageUrl: c.imageUrl ?? '' })
    setOpen(true)
  }

  const onSubmit = async (data: FormData) => {
    const payload = { ...data, imageUrl: data.imageUrl || undefined }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, ...payload })
        toast.success('Category updated')
      } else {
        await create.mutateAsync(payload)
        toast.success('Category created')
      }
      setOpen(false)
    } catch (e) {
      toast.error(typeof e === 'string' ? e : 'Failed to save')
    }
  }

  const handleDelete = (id: string) => {
    if (!confirm('Delete this category?')) return
    remove.mutate(id, {
      onSuccess: () => toast.success('Deleted'),
      onError: (e) => toast.error(typeof e === 'string' ? e : 'Cannot delete — products exist'),
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-slide-up">
        <div>
          <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-2xl tracking-tight text-white">
            Categories
          </h1>
          <p className="text-sm text-white/40 mt-1">{categories.length} categories</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5 text-xs font-semibold">
          <Plus className="h-3.5 w-3.5" />
          New category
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
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Slug</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Products</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((c) => (
                <TableRow key={c.id} className="border-white/[0.06] hover:bg-white/[0.03]">
                  <TableCell className="font-semibold text-sm text-white">{c.name}</TableCell>
                  <TableCell className="font-mono text-xs text-white/50">{c.slug}</TableCell>
                  <TableCell className="text-white/60 text-sm tabular-nums">{c.productCount}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-white/40 hover:text-white hover:bg-white/10"
                        onClick={() => openEdit(c)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-white/40 hover:text-red-400 hover:bg-red-400/10"
                        onClick={() => handleDelete(c.id)}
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
              {editing ? 'Edit category' : 'New category'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            {([
              ['name', 'Name', 'Category name'],
              ['slug', 'Slug', 'my-category'],
              ['description', 'Description', 'Optional'],
              ['imageUrl', 'Image URL', 'https://…'],
            ] as const).map(([field, lbl, ph]) => (
              <div key={field} className="space-y-1.5">
                <Label className="text-sm font-medium">{lbl}</Label>
                <Input placeholder={ph} className="h-9" {...register(field)} />
                {errors[field] && (
                  <p className="text-xs text-destructive">{errors[field]?.message}</p>
                )}
              </div>
            ))}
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
