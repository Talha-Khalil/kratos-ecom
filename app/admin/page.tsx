'use client'
import { useAdminStats } from '@/hooks/use-admin'
import { StatsCard } from '@/components/admin/stats-card'
import { Skeleton } from '@/components/ui/skeleton'
import { Users, ShoppingBag, Package, DollarSign } from 'lucide-react'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminStats()

  return (
    <div className="space-y-8">
      <div className="animate-slide-up">
        <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-2xl tracking-tight text-white">
          Dashboard
        </h1>
        <p className="text-sm text-white/40 mt-1">Store overview at a glance</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl bg-white/5" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up stagger-1">
          <StatsCard
            title="Total Users"
            value={stats.totalUsers.toLocaleString()}
            icon={<Users className="h-4 w-4" />}
          />
          <StatsCard
            title="Total Orders"
            value={stats.totalOrders.toLocaleString()}
            icon={<ShoppingBag className="h-4 w-4" />}
          />
          <StatsCard
            title="Total Products"
            value={stats.totalProducts.toLocaleString()}
            icon={<Package className="h-4 w-4" />}
          />
          <StatsCard
            title="Revenue"
            value={`$${Number(stats.revenue).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            description="Delivered orders only"
            icon={<DollarSign className="h-4 w-4" />}
          />
        </div>
      ) : null}
    </div>
  )
}
