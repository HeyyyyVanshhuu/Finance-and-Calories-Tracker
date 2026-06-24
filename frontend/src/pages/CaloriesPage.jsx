import { useState, useEffect, useCallback } from 'react'
import { getCalories, getCalorieSummary, getCalorieWeekly } from '../api'
import { CalorieForm, FoodList } from '../components/CalorieComponents'
import { CalorieBarChart } from '../components/Charts'
import { format } from 'date-fns'

const GOAL = 2000

export default function CaloriesPage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [summary, setSummary] = useState(null)
  const [logs, setLogs]     = useState([])
  const [weekly, setWeekly] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [toast, setToast]   = useState('')

  const load = useCallback(async () => {
    const [s, l, w] = await Promise.all([
      getCalorieSummary({ date_filter: date, goal: GOAL }),
      getCalories({ date_filter: date }),
      getCalorieWeekly(),
    ])
    setSummary(s.data); setLogs(l.data); setWeekly(w.data)
  }, [date])

  useEffect(() => { load() }, [load])

  const handleSuccess = () => {
    load(); setShowForm(false)
    setToast('Food logged!'); setTimeout(() => setToast(''), 2500)
  }

  const total    = summary?.total_calories ?? 0
  const goal     = summary?.goal ?? GOAL
  const pct      = Math.min((total / goal) * 100, 100)
  const remaining = Math.max(goal - total, 0)
  const isOver   = total > goal

  const mealCards = [
    { key: 'breakfast', icon: '🌅', label: 'Breakfast' },
    { key: 'lunch',     icon: '☀️', label: 'Lunch' },
    { key: 'dinner',    icon: '🌙', label: 'Dinner' },
    { key: 'snack',     icon: '🍎', label: 'Snack' },
  ]

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2>Calorie Tracker</h2>
          <p>Monitor your daily nutrition & intake</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            style={{ fontFamily:'Inter', fontSize:13, border:'1px solid var(--border-bright)', borderRadius:8, padding:'8px 12px', background:'var(--surface)', color:'var(--text)', outline:'none' }} />
          <button className="btn btn-primary"
            style={{ background:'linear-gradient(135deg,#fb923c,#f59e0b)', boxShadow:'0 4px 14px rgba(251,146,60,0.4)' }}
            onClick={() => setShowForm(v => !v)}>
            {showForm ? '✕ Close' : '🔥 Log Food'}
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><div className="card-title"><span>🍽️</span> Log Food</div></div>
          <CalorieForm onSuccess={handleSuccess} />
        </div>
      )}

      {/* Daily summary card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div className="card-title"><span>🎯</span> Daily Goal · {format(new Date(date + 'T00:00:00'), 'dd MMM yyyy')}</div>
          <span style={{ fontSize:12, color:'var(--text-dim)' }}>Goal: {goal} kcal</span>
        </div>

        {/* Big calorie number */}
        <div style={{ display:'flex', alignItems:'center', gap:24, marginBottom:20 }}>
          {/* Donut ring via SVG */}
          <svg width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r="38" fill="none" stroke="var(--bg-2)" strokeWidth="10" />
            <circle cx="45" cy="45" r="38" fill="none"
              stroke={isOver ? 'var(--red)' : pct > 80 ? 'var(--amber)' : 'var(--orange)'}
              strokeWidth="10" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 38}`}
              strokeDashoffset={`${2 * Math.PI * 38 * (1 - pct / 100)}`}
              transform="rotate(-90 45 45)"
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
            <text x="45" y="49" textAnchor="middle" fill="var(--text)" fontSize="14" fontWeight="800" fontFamily="Inter">
              {Math.round(pct)}%
            </text>
          </svg>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: isOver ? 'var(--red)' : 'var(--text)', letterSpacing: '-1px' }}>
              {total.toLocaleString()} <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-sec)' }}>kcal</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>
              {isOver
                ? <span style={{ color: 'var(--red)' }}>⚠ {(total - goal).toLocaleString()} kcal over goal</span>
                : <span>{remaining.toLocaleString()} kcal remaining</span>
              }
            </div>
            {/* Progress bar */}
            <div style={{ marginTop: 12 }}>
              <div className="progress-bar">
                <div className={`progress-fill ${isOver ? 'over' : pct > 80 ? '' : 'good'}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Meal breakdown */}
        <div className="meal-grid">
          {mealCards.map(m => (
            <div key={m.key} className="meal-card">
              <div className="meal-icon">{m.icon}</div>
              <div className="meal-name">{m.label}</div>
              <div className="meal-cals">{summary?.[m.key] ?? 0} <span>kcal</span></div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom grid */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><div className="card-title"><span>📅</span> 7-Day Trend</div></div>
          <CalorieBarChart data={weekly} />
        </div>
        <div className="card">
          <div className="card-header">
            <div className="card-title"><span>🍽️</span> Today's Log</div>
            <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>{logs.length} items</span>
          </div>
          <FoodList logs={logs} onDelete={load} />
        </div>
      </div>

      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  )
}
