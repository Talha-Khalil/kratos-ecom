interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon?: React.ReactNode
}

export function StatsCard({ title, value, description, icon }: StatsCardProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
      {icon && (
        <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center mb-3 text-primary">
          {icon}
        </div>
      )}
      <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-1">{title}</p>
      <p className="font-[family-name:var(--font-syne)] font-extrabold text-3xl text-white tabular-nums">
        {value}
      </p>
      {description && (
        <p className="text-xs text-white/40 mt-1">{description}</p>
      )}
    </div>
  )
}
