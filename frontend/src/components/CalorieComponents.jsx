import { useState, useCallback } from 'react'
import { addCalorie, deleteCalorie } from '../api'

const MEALS = [
  { value: 'breakfast', label: 'Breakfast', icon: '🌅' },
  { value: 'lunch',     label: 'Lunch',     icon: '☀️' },
  { value: 'dinner',    label: 'Dinner',    icon: '🌙' },
  { value: 'snack',     label: 'Snack',     icon: '🍎' },
]

const COMMON_FOODS = [
  { name: 'Roti (1 piece)', calories: 70 },
  { name: 'Rice (1 cup)', calories: 206 },
  { name: 'Dal (1 bowl)', calories: 120 },
  { name: 'Egg (boiled)', calories: 78 },
  { name: 'Banana', calories: 89 },
  { name: 'Apple', calories: 95 },
  { name: 'Milk (1 glass)', calories: 149 },
  { name: 'Chicken (100g)', calories: 165 },
]

const defaultForm = {
  food_name: '', calories: '', meal_type: 'breakfast',
  date: new Date().toISOString().slice(0, 10), note: '',
}

export function CalorieForm({ onSuccess }) {
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const quickFill = (food) => {
    setForm(prev => ({ ...prev, food_name: food.name, calories: food.calories }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    if (!form.food_name || !form.calories || !form.meal_type) {
      setError('Fill in all required fields.'); return
    }
    setLoading(true)
    try {
      await addCalorie({ ...form, calories: parseInt(form.calories) })
      setForm({ ...defaultForm, date: form.date })
      onSuccess?.()
    } catch { setError('Failed to save. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Meal type selector */}
      <div className="form-group" style={{ marginBottom: 14 }}>
        <label>Meal</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {MEALS.map(m => (
            <button key={m.value} type="button"
              onClick={() => setForm(p => ({ ...p, meal_type: m.value }))}
              style={{
                flex: 1, padding: '8px 4px', borderRadius: 8,
                border: `1px solid ${form.meal_type === m.value ? 'var(--orange)' : 'var(--border-bright)'}`,
                background: form.meal_type === m.value ? 'var(--orange-dim)' : 'var(--bg-2)',
                color: form.meal_type === m.value ? 'var(--orange)' : 'var(--text-sec)',
                cursor: 'pointer', fontFamily: 'Inter', fontWeight: 600, fontSize: 12,
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              }}>
              <span style={{ fontSize: 18 }}>{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick fill */}
      <div className="form-group" style={{ marginBottom: 14 }}>
        <label>Quick Add</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {COMMON_FOODS.map(f => (
            <button key={f.name} type="button" onClick={() => quickFill(f)}
              style={{
                padding: '4px 10px', borderRadius: 99, fontSize: 11.5, fontWeight: 500,
                border: '1px solid var(--border-bright)', background: 'var(--bg-2)',
                color: 'var(--text-sec)', cursor: 'pointer', fontFamily: 'Inter',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.target.style.borderColor = 'var(--orange)'; e.target.style.color = 'var(--orange)' }}
              onMouseLeave={e => { e.target.style.borderColor = 'var(--border-bright)'; e.target.style.color = 'var(--text-sec)' }}
            >
              {f.name} · {f.calories}
            </button>
          ))}
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Food Name *</label>
          <input name="food_name" value={form.food_name} onChange={handleChange} placeholder="e.g. Chicken curry" />
        </div>
        <div className="form-group">
          <label>Calories (kcal) *</label>
          <input name="calories" type="number" min="1" value={form.calories} onChange={handleChange} placeholder="0" />
        </div>
        <div className="form-group">
          <label>Date *</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Note</label>
          <input name="note" value={form.note} onChange={handleChange} placeholder="Optional…" />
        </div>
        {error && <p style={{ color: 'var(--red)', fontSize: 12.5, gridColumn: '1/-1' }}>⚠ {error}</p>}
        <div className="form-full">
          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ background: 'linear-gradient(135deg,#fb923c,#f59e0b)', boxShadow: '0 4px 14px rgba(251,146,60,0.4)' }}>
            {loading ? 'Saving…' : '🔥 Log Food'}
          </button>
        </div>
      </div>
    </form>
  )
}

export function FoodList({ logs, onDelete }) {
  const MEAL_ICONS = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎' }
  const MEAL_BG = {
    breakfast: 'var(--amber-dim)', lunch: 'var(--green-dim)',
    dinner: 'var(--blue-dim)', snack: 'var(--red-dim)',
  }

  if (!logs) return <div className="loading">Loading…</div>
  if (logs.length === 0)
    return <div className="empty-state"><div className="empty-icon">🍽️</div><p>No food logged yet today!</p></div>

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this entry?')) return
    await deleteCalorie(id); onDelete?.()
  }

  return (
    <div className="tx-list">
      {logs.map(log => (
        <div key={log.id} className="food-item">
          <div className="food-icon-dot" style={{ background: MEAL_BG[log.meal_type] }}>
            {MEAL_ICONS[log.meal_type]}
          </div>
          <div className="food-info">
            <div className="food-name">{log.food_name}</div>
            <div className="food-meta">
              <span className={`badge ${log.meal_type}`}>{log.meal_type}</span>
              {log.note && <>&nbsp;·&nbsp;<em>{log.note}</em></>}
            </div>
          </div>
          <span className="food-cals">🔥 {log.calories}</span>
          <button className="food-delete" onClick={() => handleDelete(log.id)}>✕</button>
        </div>
      ))}
    </div>
  )
}
