import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

const COLORS = ['#7c3aed','#10b981','#f59e0b','#f43f5e','#3b82f6','#a855f7','#ec4899','#14b8a6','#fb923c','#84cc16']

const tooltipStyle = {
  backgroundColor: '#1f1f35',
  borderColor: 'rgba(255,255,255,0.07)',
  borderWidth: 1,
  titleColor: '#f1f1f8',
  bodyColor: '#8b8ba7',
  padding: 10,
  cornerRadius: 8,
}

const legendStyle = {
  position: 'bottom',
  labels: { font: { family: 'Inter', size: 11 }, color: '#8b8ba7', boxWidth: 10, padding: 14 },
}

export function CategoryPieChart({ data }) {
  if (!data || data.length === 0)
    return <div className="empty-state" style={{ padding: '40px 0' }}><div className="empty-icon">📊</div><p>No data yet</p></div>

  return (
    <Doughnut
      data={{
        labels: data.map(d => d.category),
        datasets: [{ data: data.map(d => d.total), backgroundColor: COLORS.slice(0, data.length), borderWidth: 0, hoverOffset: 5 }],
      }}
      options={{ responsive: true, cutout: '68%', plugins: { legend: legendStyle, tooltip: { ...tooltipStyle, callbacks: { label: (ctx) => ` ₹${ctx.parsed.toLocaleString('en-IN')}` } } } }}
    />
  )
}

export function MonthlyBarChart({ data }) {
  if (!data || data.length === 0)
    return <div className="empty-state" style={{ padding: '40px 0' }}><div className="empty-icon">📈</div><p>No monthly data yet</p></div>

  return (
    <Bar
      data={{
        labels: data.map(d => d.month),
        datasets: [
          { label: 'Income', data: data.map(d => d.income), backgroundColor: '#10b981', borderRadius: 6, barPercentage: 0.55 },
          { label: 'Expense', data: data.map(d => d.expense), backgroundColor: '#f43f5e', borderRadius: 6, barPercentage: 0.55 },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: legendStyle, tooltip: tooltipStyle },
        scales: {
          x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 11 }, color: '#5a5a72' }, border: { display: false } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { family: 'Inter', size: 11 }, color: '#5a5a72' }, border: { display: false } },
        },
      }}
    />
  )
}

export function CalorieBarChart({ data }) {
  if (!data || data.length === 0)
    return <div className="empty-state" style={{ padding: '40px 0' }}><div className="empty-icon">🔥</div><p>No weekly data yet</p></div>

  return (
    <Bar
      data={{
        labels: data.map(d => d.day),
        datasets: [
          { label: 'Calories', data: data.map(d => d.calories), backgroundColor: '#fb923c', borderRadius: 6, barPercentage: 0.6 },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { display: false }, tooltip: { ...tooltipStyle, callbacks: { label: (ctx) => ` ${ctx.parsed.y} kcal` } } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 11 }, color: '#5a5a72' }, border: { display: false } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { font: { family: 'Inter', size: 11 }, color: '#5a5a72' }, border: { display: false } },
        },
      }}
    />
  )
}
