// Screen 3: every saved result as easy tables and cards, one tab per step.

import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import OddsBar from '../components/OddsBar.jsx'
import PriceLadder from '../components/PriceLadder.jsx'
import { Callout, Chip, Empty, Fresh, Panel, Spinner, Tile } from '../components/ui.jsx'
import { useFiles } from '../hooks/useFiles.js'
import { num, pct, rValue, rupee, tone, words } from '../format.js'

const TABS = [
  { id: 'watchlist', label: 'Watchlist', file: 'watchlist' },
  { id: 'entry', label: 'Entry', file: 'entry' },
  { id: 'plan', label: 'Exit plan', file: 'plan' },
  { id: 'odds', label: 'Odds', file: 'timemachine' },
  { id: 'orders', label: 'Orders', file: 'orders' },
  { id: 'risk', label: 'Safety', file: 'risk' },
  { id: 'alarms', label: 'Alarms', file: 'alerts' },
]

const ENTRY_TONE = { triggered: 'good', waiting: 'warn', expired: 'bad', 'no-data': 'info' }

/* ---------------------------------------------------------------- watchlist */

function Watchlist({ data }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: null, dir: 1 })
  const hits = data?.hits ?? []

  const rows = useMemo(() => {
    const q = query.trim().toUpperCase()
    let list = hits.filter((h) => !q || h.symbol.includes(q) || h.setups?.some((s) => s.toUpperCase().includes(q)))
    if (sort.key) {
      list = [...list].sort((a, b) => {
        const x = a[sort.key], y = b[sort.key]
        return (typeof x === 'string' ? x.localeCompare(y) : (x ?? 0) - (y ?? 0)) * sort.dir
      })
    }
    return list
  }, [hits, query, sort])

  const head = (key, label, cls = '') => (
    <th className={`sortable ${cls}`} onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }))}>
      {label} {sort.key === key ? (sort.dir === 1 ? '▲' : '▼') : ''}
    </th>
  )

  if (!data) return <Empty>No watchlist yet. Run “Scan for setups”.</Empty>
  return (
    <>
      <div className="tiles small">
        <Tile label="Stocks found" value={num(hits.length)} />
        <Tile label="Scanned" value={num(data.scanned)} sub={`of ${num(data.universe)} in the list`} />
        <Tile label="Based on" value={data.as_of} />
        <Tile label="Filters" value={`≥ ${rupee(data.filters?.min_price, 0)}`} sub={`volume ≥ ${num(data.filters?.min_volume)}`} />
      </div>
      <div className="row gap wrap">
        <input className="search" placeholder="Search a stock or pattern…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <span className="muted">{rows.length} shown · click a column to sort</span>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              {head('symbol', 'Stock')}
              <th>Pattern</th>
              {head('price', 'Price', 'num')}
              {head('rsi', 'RSI', 'num')}
              {head('volume', 'Volume', 'num')}
              <th>Close date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((h) => (
              <tr key={h.symbol}>
                <td className="sym">{h.symbol}</td>
                <td>{h.setups?.map((s) => <Chip key={s} tone="info">{words(s)}</Chip>)}</td>
                <td className="num">{rupee(h.price)}</td>
                <td className={`num ${h.rsi >= 70 ? 'down' : h.rsi <= 30 ? 'up' : ''}`}>{h.rsi}</td>
                <td className="num">{num(h.volume)}</td>
                <td className="muted">{h.close_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">{data.note} RSI above 70 (red) = already stretched up; below 30 (green) = stretched down.</p>
    </>
  )
}

/* ---------------------------------------------------------------- entry */

function Entry({ data }) {
  if (!data) return <Empty>No entry check yet. Run “Check one stock and save it”.</Empty>
  const orr = data.opening_range
  return (
    <>
      <div className="entry-hero">
        <div className="sym big">{data.symbol}</div>
        <Chip tone={ENTRY_TONE[data.status] ?? 'info'} dot>{data.status?.toUpperCase()}</Chip>
        <span className="muted">{data.date} · {data.setup === 'orb' ? 'opening-range breakout' : data.setup} · {data.interval} bars</span>
      </div>
      <div className="tiles small">
        <Tile label="Range high (must close above)" value={rupee(orr?.high ?? data.level)} tone="up" />
        <Tile label="Range low" value={rupee(orr?.low)} tone="down" />
        <Tile label="Trigger price" value={rupee(data.price)} sub={data.time ? `at ${data.time} · bar ${data.bar_index}` : 'not triggered'} />
        <Tile label="Checked" value={data.checked_at_ist?.slice(11, 16) ?? '–'} sub="IST" />
      </div>
      {data.reason && <Callout tone={ENTRY_TONE[data.status] ?? 'info'}>Why: {data.reason}</Callout>}
      <p className="muted small">The opening range is the high and low from 9:15 to {orr ? `9:${15 + orr.minutes}` : '9:30'}. A 5-minute close above the high is the buy signal.</p>
    </>
  )
}

/* ---------------------------------------------------------------- plan */

function Plan({ data, prices }) {
  if (!data) return <Empty>No plan yet. Run “Plan the exit”.</Empty>
  const last = prices?.prices?.[data.symbol]
  return (
    <div className="grid-2">
      <div>
        <PriceLadder entry={data.entry} stop={data.stop} target={data.target} last={last} />
      </div>
      <table className="data kvtable">
        <tbody>
          <tr><td>Stock</td><td className="sym">{data.symbol} <span className="muted">({data.date})</span></td></tr>
          <tr><td>Buy (entry)</td><td>{rupee(data.entry)} {data.entry_time && <span className="muted">at {data.entry_time}</span>}</td></tr>
          <tr><td>Stop: cut the loss</td><td className="down">{rupee(data.stop)} <span className="muted">· {data.stop_label}</span></td></tr>
          <tr><td>Target: take the profit</td><td className="up">{rupee(data.target)} <span className="muted">· {data.target_label}</span></td></tr>
          <tr><td>Risk per share</td><td>{rupee(data.risk_per_share)}</td></tr>
          <tr><td>Reward : risk</td><td>{data.reward_risk}</td></tr>
          <tr><td>NSE tick size</td><td>{rupee(data.tick_size)}</td></tr>
          <tr><td>Exit by</td><td>{data.flat_by} IST, win or lose</td></tr>
          {data.stop_detail && <tr><td>How the stop was set</td><td className="muted">{data.stop_detail}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

/* ---------------------------------------------------------------- odds */

function Odds({ data }) {
  if (!data) return <Empty>No odds yet. Run “Time machine”.</Empty>
  const mc = data.mc ?? {}
  const h = data.history
  const verdictTone = mc.avg_R_net > 0.1 ? 'good' : mc.avg_R_net < 0 ? 'bad' : 'warn'
  return (
    <>
      <Callout tone={verdictTone}><b>Verdict:</b> {data.verdict}</Callout>
      <h3 className="section-title">10,000 replays of the rest of the day</h3>
      <OddsBar win={mc.p_target} loss={mc.p_stop} neither={mc.p_neither} large />
      <div className="tiles small">
        <Tile label="Average result after charges" value={rValue(mc.avg_R_net)} tone={tone(mc.avg_R_net)} sub={`before charges ${rValue(mc.avg_R_gross)}`} />
        <Tile label="Ends in profit" value={pct(mc.p_green)} />
        <Tile label="Likely close" value={rupee(mc.median_close)} sub={`90% between ${rupee(mc.p5_close)} and ${rupee(mc.p95_close)}`} />
        <Tile label="Built from" value={`${mc.pool_sessions ?? '–'} days`} sub={`${mc.pool_from ?? ''} → ${mc.pool_to ?? ''}`} />
      </div>

      {h && (
        <>
          <h3 className="section-title">Every past day this setup fired</h3>
          <div className="tiles small">
            <Tile label="Times it fired" value={`${h.triggered} / ${h.sessions}`} sub="days" />
            <Tile label="Hit target" value={h.target} tone="up" />
            <Tile label="Hit stop" value={h.stop} tone="down" />
            <Tile label="Closed at 15:10" value={h.close} />
            <Tile label="Average after charges" value={rValue(h.avg_R_net)} tone={tone(h.avg_R_net)} />
          </div>
          <div className="table-wrap">
            <table className="data compact">
              <thead>
                <tr><th>Date</th><th>Time</th><th className="num">Entry</th><th className="num">Stop</th><th className="num">Target</th><th>Outcome</th><th className="num">Result</th></tr>
              </thead>
              <tbody>
                {[...(h.trades ?? [])].reverse().map((t) => (
                  <tr key={t.date + t.time}>
                    <td>{t.date}</td>
                    <td className="muted">{t.time}</td>
                    <td className="num">{rupee(t.entry)}</td>
                    <td className="num down">{rupee(t.stop)}</td>
                    <td className="num up">{rupee(t.target)}</td>
                    <td><Chip tone={t.outcome === 'target' ? 'good' : t.outcome === 'stop' ? 'bad' : 'info'}>{words(t.outcome)}</Chip></td>
                    <td className={`num ${tone(t.R_net)}`}>{rValue(t.R_net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="muted small">“R” = how many times your risk. +2R = won twice what you risked, −1R = lost what you risked. {data.note}</p>
    </>
  )
}

/* ---------------------------------------------------------------- orders */

function Orders({ data }) {
  const orders = data?.orders ?? []
  if (!data) return <Empty>No orders yet. Run “How many shares”.</Empty>
  return (
    <>
      <Callout tone="info">{data.note}</Callout>
      {orders.map((o, i) => (
        <div key={i} className="ticket">
          <div className="ticket-head">
            <span className={`side ${o.side === 'BUY' ? 'up' : 'down'}`}>{o.side}</span>
            <span className="sym big">{o.qty} × {o.tradingsymbol}</span>
            <Chip tone="info">{o.exchange} · {o.product} · {o.order_type}</Chip>
            {data.paper && <Chip tone="good">PAPER</Chip>}
          </div>
          <div className="tiles small">
            <Tile label="Value" value={rupee(o.qty * (o.plan?.entry ?? 0), 0)} sub={`at ${rupee(o.plan?.entry)}`} />
            <Tile label="Stop" value={rupee(o.stop_loss)} tone="down" />
            <Tile label="Target" value={rupee(o.target)} tone="up" />
            <Tile label="Max loss at stop" value={rupee(o.max_loss_inr)} tone="down" sub={`incl. ${rupee(o.charges_estimate_inr)} charges`} />
            <Tile label="Flat by" value={o.flat_by} sub="IST" />
          </div>
          <p className="muted small">Why: {o.why}</p>
        </div>
      ))}
    </>
  )
}

/* ---------------------------------------------------------------- risk */

function Risk({ data }) {
  if (!data) return <Empty>No safety check yet. Run “Safety check”.</Empty>
  return (
    <>
      <div className="tiles small">
        <Tile label="Passed" value={data.pass} tone="up" />
        <Tile label="Blocked" value={data.block} tone={data.block ? 'down' : ''} />
        <Tile label="Cash left after" value={rupee(data.cash_after, 0)} />
        <Tile label="Checked" value={data.now_ist?.slice(11) ?? '–'} sub={`IST · ${data.date}`} />
      </div>
      {(data.results ?? []).map((r) => (
        <div key={r.index} className={`verdict ${r.verdict === 'PASS' ? 'pass' : 'block'}`}>
          <div className="verdict-head">
            <span className="verdict-badge">{r.verdict}</span>
            <span className="sym big">{r.symbol}</span>
            <span className="muted">{r.amount} · {rupee(r.value_inr, 0)} · max loss {rupee(r.max_loss)}</span>
          </div>
          <ul className="reasons">
            {(r.reasons ?? []).map((t, i) => <li key={'r' + i} className="down">✕ {t}</li>)}
            {(r.warnings ?? []).map((t, i) => <li key={'w' + i} className="warn-text">! {t}</li>)}
            {(r.info ?? []).map((t, i) => <li key={'i' + i}>✓ {t}</li>)}
          </ul>
        </div>
      ))}
      <p className="muted small">PASS means the order fits your rules (size, time, limits). It does not mean the trade is good: the Odds tab decides that.</p>
    </>
  )
}

/* ---------------------------------------------------------------- alarms */

function Alarms({ alerts, state, prices }) {
  const rules = alerts?.rules ?? []
  const rung = state?.rung ?? {}
  if (!alerts) return <Empty>No alarms yet. Run “Set the alarms”.</Empty>
  return (
    <>
      <table className="data">
        <thead><tr><th>Alarm</th><th>Stock</th><th className="num">Price / time</th><th>Note</th><th>State</th></tr></thead>
        <tbody>
          {rules.map((r) => (
            <tr key={r.id}>
              <td className={`alarm-type ${r.type}`}>{r.type === 'stop' ? '▼' : r.type === 'target' ? '▲' : '⏰'} {words(r.label || r.type)}</td>
              <td className="sym">{r.symbol}</td>
              <td className="num mono">{r.price != null ? rupee(r.price) : `${r.at} IST`}</td>
              <td className="muted">{r.note ?? (r.mis ? 'MIS square-off reminder' : '')}</td>
              <td>{rung[r.id] ? <Chip tone="bad" dot>RANG</Chip> : <Chip tone="info">armed</Chip>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {prices?.prices && (
        <>
          <h3 className="section-title">Latest prices</h3>
          <div className="tiles small">
            {Object.entries(prices.prices).map(([sym, p]) => {
              const prev = prices.detail?.[sym]?.prev_close
              const ch = prev ? (p - prev) / prev : null
              return <Tile key={sym} label={sym} value={rupee(p)} tone={tone(ch)} sub={ch != null ? `${ch > 0 ? '+' : ''}${pct(ch, 2)} today` : ''} />
            })}
          </div>
          <p className="muted small">{prices.note} As of {prices.as_of_ist?.slice(11, 16)} IST.</p>
        </>
      )}
      {state?.last_check && <p className="muted small">Last alarm check: {new Date(state.last_check).toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' })} IST</p>}
    </>
  )
}

/* ---------------------------------------------------------------- page */

export default function Results() {
  const { files, error, refresh } = useFiles()
  const [search, setSearch] = useSearchParams()
  const tab = TABS.some((t) => t.id === search.get('tab')) ? search.get('tab') : 'watchlist'
  const setTab = (id) => setSearch({ tab: id }, { replace: true })

  if (error) return <Callout tone="bad">{error}</Callout>
  if (!files) return <p className="muted"><Spinner /> Loading…</p>
  const current = TABS.find((t) => t.id === tab)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Results</h1>
          <p>What every step saved, as tables and cards. Check the date chip: amber means an old result from another day.</p>
        </div>
        <button className="btn btn-ghost" onClick={refresh}>↻ Refresh</button>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''} ${files[t.file]?.exists ? '' : 'missing'}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <Panel title={current.label} sub={files[current.file].file} right={<Fresh file={files[current.file]} />}>
        {tab === 'watchlist' && <Watchlist data={files.watchlist.data} />}
        {tab === 'entry' && <Entry data={files.entry.data} />}
        {tab === 'plan' && <Plan data={files.plan.data} prices={files.prices.data} />}
        {tab === 'odds' && <Odds data={files.timemachine.data} />}
        {tab === 'orders' && <Orders data={files.orders.data} />}
        {tab === 'risk' && <Risk data={files.risk.data} />}
        {tab === 'alarms' && <Alarms alerts={files.alerts.data} state={files.alert_state.data} prices={files.prices.data} />}
      </Panel>
    </>
  )
}
