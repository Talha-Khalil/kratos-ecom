'use client'
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/use-admin'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import type { OrderStatus } from '@/lib/types'

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

const statusStyles: Record<OrderStatus, string> = {
  pending: 'text-amber-400',
  processing: 'text-blue-400',
  shipped: 'text-violet-400',
  delivered: 'text-emerald-400',
  cancelled: 'text-red-400',
}

export default function AdminOrdersPage() {
  const { data: orders = [], isLoading } = useAdminOrders()
  const update = useUpdateOrderStatus()

  const changeStatus = (id: string, status: OrderStatus) => {
    update.mutate(
      { id, status },
      {
        onSuccess: () => toast.success('Status updated'),
        onError: () => toast.error('Failed to update status'),
      }
    )
  }

  return (
    <div className="space-y-6">
      <div className="animate-slide-up">
        <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-2xl tracking-tight text-white">
          Orders
        </h1>
        <p className="text-sm text-white/40 mt-1">{orders.length} total orders</p>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] overflow-hidden animate-slide-up stagger-1">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10 bg-white/5 rounded" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/[0.08] hover:bg-transparent">
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Order</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Date</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Total</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} className="border-white/[0.06] hover:bg-white/[0.03]">
                  <TableCell className="font-mono text-xs text-white/60">
                    #{order.id.slice(-8).toUpperCase()}
                  </TableCell>
                  <TableCell className="text-sm text-white/60">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-[family-name:var(--font-syne)] font-bold text-white tabular-nums">
                    ${Number(order.total).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onValueChange={(v) => changeStatus(order.id, v as OrderStatus)}
                    >
                      <SelectTrigger className={`w-32 h-7 text-xs border-white/10 bg-white/5 ${statusStyles[order.status]}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className={`text-xs ${statusStyles[s]}`}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}
