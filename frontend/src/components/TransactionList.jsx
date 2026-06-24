import { deleteTransaction } from '../api'
import { format } from 'date-fns'

const fmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

export default function TransactionList({ transactions, onDelete }) {
  if (!transactions) return <div className="loading">Loading…</div>
  if (transactions.length === 0)
    return <div className="empty-state"><div className="empty-icon">📭</div><p>No transactions yet. Add your first one!</p></div>

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return
    await deleteTransaction(id); onDelete?.()
  }

  return (
    <div className="tx-list">
      {transactions.map(tx => (
        <div key={tx.id} className="tx-item">
          <span className={`tx-dot ${tx.type}`} />
          <div className="tx-info">
            <div className="tx-title">{tx.title}</div>
            <div className="tx-meta">
              <span className={`badge ${tx.type}`}>{tx.category}</span>
              &nbsp;·&nbsp;{format(new Date(tx.date + 'T00:00:00'), 'dd MMM yyyy')}
              {tx.note && <>&nbsp;·&nbsp;<em style={{ color: 'var(--text-dim)' }}>{tx.note}</em></>}
            </div>
          </div>
          <span className={`tx-amount ${tx.type}`}>
            {tx.type === 'income' ? '+' : '-'}{fmt.format(tx.amount)}
          </span>
          <button className="tx-delete" onClick={() => handleDelete(tx.id)} title="Delete">✕</button>
        </div>
      ))}
    </div>
  )
}
