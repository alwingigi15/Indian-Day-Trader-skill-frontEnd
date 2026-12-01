// The trading day as a row of steps: green tick = done today, amber = an old result, grey = not yet.

import { freshness } from '../hooks/useFiles.js'

export const DAY_FLOW = [
  { key: 'watchlist', label: 'Scan', hint: 'stocks to watch' },
  { key: 'entry', label: 'Entry', hint: 'breakout check' },
  { key: 'plan', label: 'Exit plan', hint: 'stop & target' },
  { key: 'timemachine', label: 'Odds', hint: 'time machine' },
  { key: 'orders', label: 'Shares', hint: 'position size' },
  { key: 'risk', label: 'Safety', hint: 'PASS / BLOCK' },
  { key: 'alerts', label: 'Alarms', hint: 'stop, target, 15:10' },
]

export default function DayProgress({ files }) {
  return (
    <ol className="stepper">
      {DAY_FLOW.map((s, i) => {
        const state = files ? freshness(files[s.key]) : 'none'
        return (
          <li key={s.key} className={`stepper-item ${state}`}>
            <span className="stepper-dot">{state === 'today' ? '✓' : i + 1}</span>
            <span className="stepper-label">{s.label}</span>
            <span className="stepper-hint">
              {state === 'today' ? 'done today' : state === 'old' ? `old · ${files[s.key].updated.slice(0, 10)}` : s.hint}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
