// Win / loss / neither as one coloured bar, from the time machine.

import { pct } from '../format.js'

export default function OddsBar({ win, loss, neither, large = false }) {
  if (win == null || loss == null) return null
  const rest = neither ?? Math.max(0, 1 - win - loss)
  return (
    <div className={`odds ${large ? 'large' : ''}`}>
      <div className="odds-bar">
        <span className="seg win" style={{ width: pct(win) }} title={`Target first ${pct(win)}`} />
        <span className="seg neither" style={{ width: pct(rest) }} title={`Neither ${pct(rest)}`} />
        <span className="seg loss" style={{ width: pct(loss) }} title={`Stop first ${pct(loss)}`} />
      </div>
      <div className="odds-legend">
        <span className="up">▲ Win {pct(win)}</span>
        <span className="muted">Neither {pct(rest)}</span>
        <span className="down">▼ Loss {pct(loss)}</span>
      </div>
    </div>
  )
}
