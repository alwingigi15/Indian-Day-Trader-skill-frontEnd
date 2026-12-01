// Small building blocks used on every screen.

import { freshness } from '../hooks/useFiles.js'

export function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#161a1e" />
      <line x1="9" y1="5" x2="9" y2="27" stroke="#f6465d" strokeWidth="2" />
      <rect x="5.5" y="10" width="7" height="12" rx="1.5" fill="#f6465d" />
      <line x1="22" y1="4" x2="22" y2="26" stroke="#0ecb81" strokeWidth="2" />
      <rect x="18.5" y="7" width="7" height="14" rx="1.5" fill="#0ecb81" />
    </svg>
  )
}

export function Panel({ title, sub, right, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      {(title || right) && (
        <header className="panel-head">
          <div>
            {title && <h2 className="panel-title">{title}</h2>}
            {sub && <p className="panel-sub">{sub}</p>}
          </div>
          {right && <div className="panel-right">{right}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

export function Chip({ tone = 'info', children, dot = false }) {
  return (
    <span className={`chip ${tone}`}>
      {dot && <span className="chip-dot" />}
      {children}
    </span>
  )
}

export function Tile({ label, value, sub, tone = '' }) {
  return (
    <div className="tile">
      <div className="tile-label">{label}</div>
      <div className={`tile-value ${tone}`}>{value}</div>
      {sub && <div className="tile-sub">{sub}</div>}
    </div>
  )
}

export function Callout({ tone = 'info', children }) {
  return <div className={`callout ${tone}`}>{children}</div>
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>
}

// Shows when a file was saved: today (green), an older day (amber), or not yet
export function Fresh({ file }) {
  const state = freshness(file)
  if (state === 'none') return <Chip tone="info">not created yet</Chip>
  return state === 'today'
    ? <Chip tone="good">today {file.updated.slice(11)}</Chip>
    : <Chip tone="warn">old · {file.updated}</Chip>
}

export function Spinner() {
  return <span className="spinner" aria-label="running" />
}
