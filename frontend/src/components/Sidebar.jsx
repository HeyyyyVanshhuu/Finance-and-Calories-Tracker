import { NavLink } from 'react-router-dom'

const navItems = [
  { section: 'Finance', items: [
    { to: '/',             label: 'Dashboard',    icon: '▦' },
    { to: '/transactions', label: 'Transactions', icon: '↕' },
  ]},
  { section: 'Health', items: [
    { to: '/calories',     label: 'Calories',     icon: '🔥' },
  ]},
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">💰</div>
        <h1>DailyTrack</h1>
        <p>Finance & Health</p>
      </div>

      {navItems.map(section => (
        <div key={section.section}>
          <div className="nav-section-label">{section.section}</div>
          {section.items.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}

      <div className="sidebar-footer">
        <p>DailyTrack v2.0</p>
      </div>
    </aside>
  )
}
