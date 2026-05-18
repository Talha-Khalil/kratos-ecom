'use client'
import { useAdminUsers } from '@/hooks/use-admin'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'

export default function AdminUsersPage() {
  const { data: users = [], isLoading } = useAdminUsers()

  return (
    <div className="space-y-6">
      <div className="animate-slide-up">
        <h1 className="font-[family-name:var(--font-syne)] font-extrabold text-2xl tracking-tight text-white">
          Users
        </h1>
        <p className="text-sm text-white/40 mt-1">{users.length} registered users</p>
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
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Email</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Name</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Role</TableHead>
                <TableHead className="text-white/40 text-xs font-semibold uppercase tracking-widest">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id} className="border-white/[0.06] hover:bg-white/[0.03]">
                  <TableCell className="text-sm text-white/80">{u.email}</TableCell>
                  <TableCell className="text-sm text-white/60">{u.name ?? '—'}</TableCell>
                  <TableCell>
                    <Badge
                      variant={u.role === 'admin' ? 'default' : 'secondary'}
                      className="text-[10px] capitalize"
                    >
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-white/40">
                    {new Date(u.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric',
                    })}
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
