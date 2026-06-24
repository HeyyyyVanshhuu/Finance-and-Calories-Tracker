import { useState, useEffect, useCallback } from 'react'
import TransactionList from '../components/TransactionList'
import TransactionForm from '../components/TransactionForm'
import { getTransactions, getCategories } from '../api'

export default function Transactions() {
  const [transactions, setTransactions] = useState(null)
  const [categories, setCategories] = useState({ income: [], expense: [] })
  const [filters, setFilters] = useState({ type: '', category: '', month: '', year: '' })
  const [showForm, setShowForm] = useState(false)
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    const params = {}
    if (filters.type) params.type = filters.type
    if (filters.category) params.category = filters.category
    if (filters.month) params.month = filters.month
    if (filters.year) params.year = filters.year
    const r = await getTransactions(params)
    setTransactions(r.data)
  }, [filters])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    getCategories().then(r => setCategories(r.data))
  }, [])

  const allCategories = [...categories.income, ...categories.expense]
  const filteredCategories = filters.type
    ? (categories[filters.type] || [])
    : allCategories

  const handleFilter = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'type' ? { category: '' } : {}),
    }))
  }

  const handleSuccess = () => {
    load()
    setShowForm(false)
    setToast('Transaction added!')
    setTimeout(() => setToast(''), 2500)
  }

  const now = new Date()
  const years = [now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2]
  const months = [
    ['1','January'],['2','February'],['3','March'],['4','April'],
    ['5','May'],['6','June'],['7','July'],['8','August'],
    ['9','September'],['10','October'],['11','November'],['12','December'],
  ]

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h2>Transactions</h2>
          <p>View and manage all your transactions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? '✕ Close' : '+ Add'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title">New Transaction</div>
          <TransactionForm onSuccess={handleSuccess} />
        </div>
      )}

      {/* Filters */}
      <div className="filter-bar">
        <select name="type" value={filters.type} onChange={handleFilter}>
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select name="category" value={filters.category} onChange={handleFilter}>
          <option value="">All Categories</option>
          {filteredCategories.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select name="month" value={filters.month} onChange={handleFilter}>
          <option value="">All Months</option>
          {months.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>

        <select name="year" value={filters.year} onChange={handleFilter}>
          <option value="">All Years</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>

        {(filters.type || filters.category || filters.month || filters.year) && (
          <button
            className="btn btn-ghost"
            style={{ fontSize: 12 }}
            onClick={() => setFilters({ type: '', category: '', month: '', year: '' })}
          >
            ✕ Clear
          </button>
        )}

        <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted)' }}>
          {transactions?.length ?? '…'} record{transactions?.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="card">
        <TransactionList transactions={transactions} onDelete={load} />
      </div>

      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  )
}
