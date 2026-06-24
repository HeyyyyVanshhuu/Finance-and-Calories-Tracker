import { useState, useEffect } from 'react'
import { createTransaction, getCategories } from '../api'

const defaultForm = {
  title: '', amount: '', type: 'expense',
  category: '', date: new Date().toISOString().slice(0, 10), note: '',
}

export default function TransactionForm({ onSuccess }) {
  const [form, setForm] = useState(defaultForm)
  const [categories, setCategories] = useState({ income: [], expense: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { getCategories().then(r => setCategories(r.data)) }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value, ...(name === 'type' ? { category: '' } : {}) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    if (!form.title || !form.amount || !form.category || !form.date) {
      setError('Fill in all required fields.'); return
    }
    setLoading(true)
    try {
      await createTransaction({ ...form, amount: parseFloat(form.amount) })
      setForm({ ...defaultForm, date: new Date().toISOString().slice(0, 10) })
      onSuccess?.()
    } catch { setError('Failed to save. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group form-full">
          <label>Type</label>
          <div className="type-toggle">
            <button type="button" className={`type-btn ${form.type === 'income' ? 'active-income' : ''}`}
              onClick={() => setForm(p => ({ ...p, type: 'income', category: '' }))}>↑ Income</button>
            <button type="button" className={`type-btn ${form.type === 'expense' ? 'active-expense' : ''}`}
              onClick={() => setForm(p => ({ ...p, type: 'expense', category: '' }))}>↓ Expense</button>
          </div>
        </div>
        <div className="form-group">
          <label>Title *</label>
          <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Monthly salary" />
        </div>
        <div className="form-group">
          <label>Amount (₹) *</label>
          <input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={handleChange} placeholder="0.00" />
        </div>
        <div className="form-group">
          <label>Category *</label>
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="">Select category</option>
            {(categories[form.type] || []).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Date *</label>
          <input name="date" type="date" value={form.date} onChange={handleChange} />
        </div>
        <div className="form-group form-full">
          <label>Note</label>
          <textarea name="note" value={form.note} onChange={handleChange} placeholder="Optional note…" />
        </div>
        {error && <p style={{ color: 'var(--red)', fontSize: '12.5px', gridColumn: '1/-1' }}>⚠ {error}</p>}
        <div className="form-full">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : '+ Add Transaction'}
          </button>
        </div>
      </div>
    </form>
  )
}
