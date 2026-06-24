const colorMap = {
  balance:      { accent: 'linear-gradient(90deg,#7c3aed,#a855f7)', iconBg: 'rgba(124,58,237,0.15)' },
  income:       { accent: 'linear-gradient(90deg,#10b981,#34d399)', iconBg: 'rgba(16,185,129,0.15)' },
  expense:      { accent: 'linear-gradient(90deg,#f43f5e,#fb7185)', iconBg: 'rgba(244,63,94,0.15)' },
  savings_rate: { accent: 'linear-gradient(90deg,#3b82f6,#60a5fa)', iconBg: 'rgba(59,130,246,0.15)' },
  calories:     { accent: 'linear-gradient(90deg,#fb923c,#fbbf24)', iconBg: 'rgba(251,146,60,0.15)' },
}

const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

export default function StatCard({ label, value, icon, type }) {
  const colors = colorMap[type] || colorMap.balance

  const display = () => {
    if (type === 'savings_rate') return `${Number(value).toFixed(1)}%`
    if (type === 'calories') return `${value} kcal`
    return fmt.format(value)
  }

  return (
    <div className="stat-card" style={{ '--card-accent': colors.accent, '--card-icon-bg': colors.iconBg }}>
      <div className="stat-icon-wrap" style={{ background: colors.iconBg }}>
        {icon}
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{display()}</div>
    </div>
  )
}
