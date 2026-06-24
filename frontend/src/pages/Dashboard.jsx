import { useState, useEffect, useCallback } from 'react'
import StatCard from '../components/StatCard'
import { CategoryPieChart, MonthlyBarChart } from '../components/Charts'
import TransactionList from '../components/TransactionList'
import TransactionForm from '../components/TransactionForm'
import { getSummary, getCategoryBreakdown, getMonthly, getTransactions } from '../api'
import { format } from 'date-fns'

const now = new Date()
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function Dashboard() {
  const [year] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [summary, setSummary] = useState(null)
  const [categoryData, setCategoryData] = useState([])
  const [monthlyData, setMonthlyData] = useState([])
  const [recentTx, setRecentTx] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    const params = { year, month }
    const [s, cat, monthly, tx] = await Promise.all([
      getSummary(params),
      getCategoryBreakdown({ ...params, type: 'expense' }),
      getMonthly({ year }),
      getTransactions({ year, month }),
    ])
    setSummary(s.data)
    setCategoryData(cat.data)
    setMonthlyData(monthly.data)
    setRecentTx(tx.data.slice(0, 8))
  }, [year, month])

  useEffect(() => { load() }, [load])

  const handleSuccess = () => {
    load(); setShowForm(false)
    setToast('Transaction added!'); setTimeout(() => setToast(''), 2500)
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>{format(now, 'EEEE, do MMMM yyyy')} · Financial Overview</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select value={month} onChange={e => setMonth(Number(e.target.value))}
            style={{ fontFamily:'Inter', fontSize:13, border:'1px solid var(--border-bright)', borderRadius:8, padding:'8px 12px', background:'var(--surface)', color:'var(--text)', outline:'none', cursor:'pointer' }}>
            {MONTH_NAMES.map((m, i) => <option key={m} value={i + 1}>{m} {year}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}>
            {showForm ? '✕ Close' : '+ Add'}
          </button>
        </div>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><div className="card-title"><span>💸</span> New Transaction</div></div>
          <TransactionForm onSuccess={handleSuccess} />
        </div>
      )}

      {/* Stat cards */}
      <div className="stat-grid">
        <StatCard label="Balance"      value={summary?.balance       ?? 0} icon="💳" type="balance" />
        <StatCard label="Total Income"  value={summary?.total_income  ?? 0} icon="↑"  type="income" />
        <StatCard label="Total Expense" value={summary?.total_expense ?? 0} icon="↓"  type="expense" />
        <StatCard label="Savings Rate"  value={summary?.savings_rate  ?? 0} icon="🎯" type="savings_rate" />
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><div className="card-title"><span>🍩</span> Expenses by Category</div></div>
          <CategoryPieChart data={categoryData} />
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title"><span>📊</span> Monthly Overview — {year}</div></div>
          <MonthlyBarChart data={monthlyData} />
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card">
        <div className="card-header">
          <div className="card-title"><span>🕐</span> Recent Transactions</div>
          <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>{recentTx.length} shown</span>
        </div>
        <TransactionList transactions={recentTx} onDelete={load} />
      </div>

      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  )
}
