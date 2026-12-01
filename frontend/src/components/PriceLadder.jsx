// A vertical price scale: target (green) on top, entry in the middle, stop (red) below,
// and the latest price as a marker. The green band is the profit zone, the red band the loss zone.

import { rupee } from '../format.js'

export default function PriceLadder({ entry, stop, target, last }) {
  if (entry == null || stop == null || target == null) return null
  const values = [entry, stop, target, last].filter((v) => v != null)
  let lo = Math.min(...values)
  let hi = Math.max(...values)
  const pad = (hi - lo) * 0.18 || 1
  lo -= pad
  hi += pad
  const y = (v) => ((hi - v) / (hi - lo)) * 100

  const lines = [
    { key: 'target', v: target, label: 'Target' },
    { key: 'entry', v: entry, label: 'Entry' },
    { key: 'stop', v: stop, label: 'Stop' },
  ]

  // The "Last" tag sits on its own line; if it would cover another line's label, nudge the tag away.
  let lastY = last != null ? y(last) : null
  if (lastY != null) {
    const GAP = 13
    for (const l of [...lines].sort((a, b) => Math.abs(y(a.v) - lastY) - Math.abs(y(b.v) - lastY))) {
      const d = lastY - y(l.v)
      if (Math.abs(d) < GAP) lastY = y(l.v) + (d >= 0 && y(l.v) + GAP <= 96 ? GAP : -GAP)
    }
    lastY = Math.min(96, Math.max(4, lastY))
  }

  return (
    <div className="ladder">
      <div className="ladder-zone profit" style={{ top: `${y(target)}%`, height: `${y(entry) - y(target)}%` }}>
        <span>profit zone</span>
      </div>
      <div className="ladder-zone loss" style={{ top: `${y(entry)}%`, height: `${y(stop) - y(entry)}%` }}>
        <span>loss zone</span>
      </div>
      {lines.map((l) => (
        <div key={l.key} className={`ladder-line ${l.key}`} style={{ top: `${y(l.v)}%` }}>
          <span className="ladder-label">{l.label}</span>
          <span className="ladder-price">{rupee(l.v)}</span>
        </div>
      ))}
      {last != null && (
        <>
          <div className={`ladder-now ${last >= entry ? 'up' : 'down'}`} style={{ top: `${y(last)}%` }} />
          <div className={`ladder-last ${last >= entry ? 'up' : 'down'}`} style={{ top: `${lastY}%` }}>
            <span>Last {rupee(last)}</span>
          </div>
        </>
      )}
    </div>
  )
}
