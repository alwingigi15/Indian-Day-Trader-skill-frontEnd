// Screen 1: the market, today's progress, the current trade and the key numbers at a glance.

import { Link } from 'react-router-dom'
import DayProgress from '../components/DayProgress.jsx'
import OddsBar from '../components/OddsBar.jsx'
import PriceLadder from '../components/PriceLadder.jsx'
import { Callout, Chip, Empty, Panel, Spinner, Tile } from '../components/ui.jsx'
import { freshness, useFiles } from '../hooks/useFiles.js'
import { useRun } from '../RunContext.jsx'
import { num, pct, rupee, signedRupee, todayIST, tone, words } from '../format.js'

const ENTRY_TONE = { triggered: 'good', waiting: 'warn', expired: 'bad', 'no-data': 'info' }

function MarketPanel() {
  const { status, statusError } = useRun()
  return (
    <Panel title="Market" sub="NSE cash market · India time">
      {statusError ? (
        <Callout tone="bad">{statusError}</Callout>
      ) : !status ? (
        <p className="muted"><Spinner /> Checking…</p>
      ) : (
        <div className="market">
          <div className={`market-state ${status.open ? 'up' : 'down'}`}>
            <span className="pulse big" /> {status.open ? 'OPEN' : 'CLOSED'}
          </div>
          <dl className="kv">
            <dt>Now</dt><dd>{status.now_ist} IST · {status.weekday}</dd>
            <dt>Session</dt><dd>{status.opens} – {status.closes}</dd>
            <dt>Why</dt><dd>{status.reason}</dd>
            {!status.open && <><dt>Next open</dt><dd>{status.next_open}</dd></>}
            <dt>No new trades after</dt><dd>14:45</dd>
            <dt>Be flat by</dt><dd>15:10</dd>
          </dl>
        </div>
      )}
    </Panel>
  )
}

function RulesPanel({ config }) {
  return (
    <Panel title="Your rules" sub="from trader/config.json">
      {!config ? (
        <Empty>No settings yet. Copy trader-budget/config.example.json to trader/config.json.</Empty>
      ) : (
        <dl className="kv">
          <dt>Budget</dt><dd>{rupee(config.budget, 0)}</dd>
          <dt>Max loss / trade</dt><dd className="down">{rupee(config.max_loss_per_trade_inr, 0)}</dd>
          <dt>Max loss / day</dt><dd className="down">{rupee(config.max_daily_loss_inr, 0)}</dd>
          <dt>Trades / day</dt><dd>{config.max_trades_per_day ?? '–'}</dd>
          <dt>Min reward:risk</dt><dd>{config.min_reward_risk ?? '–'}</dd>
          <dt>Mode</dt>
          <dd>{config.paper ? <Chip tone="good">PAPER · practice</Chip> : <Chip tone="bad">LIVE money</Chip>}</dd>
        </dl>
      )}
    </Panel>
  )
}

function AlarmPanel({ alerts, alertState, prices }) {
  const { steps, runOne, running, autoAlarms, setAutoAlarms, lastAuto } = useRun()
  const rules = alerts?.rules ?? []
  const rung = alertState?.rung ?? {}
  const check = steps.find((s) => s.id === 'alerts_check')
  return (
    <Panel
      title="Alarms"
      sub={prices?.as_of_ist ? `last price check ${prices.as_of_ist.slice(11, 16)} IST` : 'stop · target · flat-by time'}
      right={
        <label className="toggle" title="Runs “Check the alarms” every 2 minutes">
          <input type="checkbox" checked={autoAlarms} onChange={(e) => setAutoAlarms(e.target.checked)} disabled={!rules.length} />
          <span className="toggle-track"><span className="toggle-knob" /></span>
          <span>Auto-check</span>
        </label>
      }
    >
      {rules.length === 0 ? (
        <Empty>No alarms set. Run “Set the alarms” after you plan a trade.</Empty>
      ) : (
        <ul className="alarm-list">
          {rules.map((r) => (
            <li key={r.id} className={rung[r.id] ? 'rung' : ''}>
              <span className={`alarm-type ${r.type}`}>{r.type === 'stop' ? '▼' : r.type === 'target' ? '▲' : '⏰'} {words(r.label || r.type)}</span>
              <span className="mono">{r.price != null ? rupee(r.price) : `${r.at} IST`}</span>
              <span className="muted">{r.symbol}</span>
              {rung[r.id] ? <Chip tone="bad" dot>RANG</Chip> : <Chip tone="info">armed</Chip>}
            </li>
          ))}
        </ul>
      )}
      <div className="row gap">
        <button className="btn btn-primary btn-sm" disabled={!check || !rules.length || !!running} onClick={() => runOne(check)}>
          {running === 'alerts_check' ? <><Spinner /> Checking</> : 'Check now'}
        </button>
        {autoAlarms && <span className="muted">Auto-check on · every 2 min{lastAuto ? ` · last ${lastAuto}` : ''}</span>}
      </div>
    </Panel>
  )
}

export default function Dashboard() {
  const { files, error } = useFiles()
  if (error) {
    return (
      <Callout tone="bad">
        {error}
        <br />Open a terminal in the indian-day-trader-skill folder (the one with the tools) and run: <code>python backend/server.py</code>
      </Callout>
    )
  }
  if (!files) return <p className="muted"><Spinner /> Loading…</p>

  const plan = files.plan.data
  const entry = files.entry.data
  const tm = files.timemachine.data
  const order = files.orders.data?.orders?.[0]
  const risk = files.risk.data?.results?.[0]
  const hits = files.watchlist.data?.hits ?? []
  const rules = files.alerts.data?.rules ?? []
  const rungCount = Object.keys(files.alert_state.data?.rung ?? {}).length
  const last = plan ? files.prices.data?.prices?.[plan.symbol] : null
  const priceTime = files.prices.data?.as_of_ist
  const qty = order && plan && order.symbol === plan.symbol ? order.qty : null
  const pnl = last != null && qty ? (last - plan.entry) * qty : null
  const planIsOld = plan && plan.date !== todayIST()

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Today, {todayIST()} · everything the tools have saved, at a glance.</p>
        </div>
        <Link to="/steps" className="btn btn-primary">▶ Go to the steps</Link>
      </div>

      <Panel title="Today's progress" sub="green = done today · amber = an old result from another day · grey = not yet">
        <DayProgress files={files} />
      </Panel>

      <div className="tiles">
        <Tile label="Watchlist" value={num(hits.length)} sub={freshness(files.watchlist) === 'today' ? 'stocks to watch today' : 'from an earlier scan'} />
        <Tile
          label="Entry"
          value={entry ? <Chip tone={ENTRY_TONE[entry.status] ?? 'info'} dot>{entry.status?.toUpperCase()}</Chip> : '–'}
          sub={entry ? `${entry.symbol}${entry.price != null ? ' @ ' + rupee(entry.price) : ''}` : 'no check yet'}
        />
        <Tile label="Win odds" value={tm ? pct(tm.mc?.p_target) : '–'} tone={tm ? (tm.mc?.p_target >= 0.5 ? 'up' : 'down') : ''}
              sub={tm ? `loss ${pct(tm.mc?.p_stop)} · ${num(tm.mc?.replays)} replays` : 'run the time machine'} />
        <Tile label="Safety" value={risk ? risk.verdict : '–'} tone={risk ? (risk.verdict === 'PASS' ? 'up' : 'down') : ''}
              sub={risk ? `${risk.symbol} · max loss ${rupee(risk.max_loss)}` : 'not checked yet'} />
        <Tile label="Order" value={order ? `${order.qty} sh` : '–'} sub={order ? `${order.side} ${order.tradingsymbol} · ${order.product}` : 'no order yet'} />
        <Tile label="Alarms" value={rules.length ? `${rules.length}` : '–'} tone={rungCount ? 'down' : ''}
              sub={rules.length ? (rungCount ? `${rungCount} rang!` : 'all armed') : 'none set'} />
      </div>

      <div className="grid-3">
        <MarketPanel />

        <Panel
          title="Current trade"
          sub={plan ? `${plan.symbol} · ${plan.date} · ${plan.setup === 'orb' ? 'opening-range breakout' : plan.setup}` : 'from trader/plan.json'}
          right={plan && (planIsOld ? <Chip tone="warn">old plan</Chip> : <Chip tone="good">today</Chip>)}
        >
          {!plan ? (
            <Empty>No plan yet. When a stock says TRIGGERED, run “Plan the exit”.</Empty>
          ) : (
            <div className="trade">
              <PriceLadder entry={plan.entry} stop={plan.stop} target={plan.target} last={last} />
              <dl className="kv">
                <dt>Entry</dt><dd>{rupee(plan.entry)} {plan.entry_time && <span className="muted">at {plan.entry_time}</span>}</dd>
                <dt>Stop</dt><dd className="down">{rupee(plan.stop)}</dd>
                <dt>Target</dt><dd className="up">{rupee(plan.target)}</dd>
                <dt>Risk / share</dt><dd>{rupee(plan.risk_per_share)}</dd>
                <dt>Reward:risk</dt><dd>{plan.reward_risk}</dd>
                {last != null && (
                  <>
                    <dt>Last price</dt>
                    <dd className={tone(last - plan.entry)}>
                      {rupee(last)}
                      <div className="muted small">
                        {priceTime?.slice(0, 10) === todayIST() ? `at ${priceTime.slice(11, 16)} IST` : `old · ${priceTime?.replace('T', ' ').slice(0, 16)}`}
                      </div>
                    </dd>
                  </>
                )}
                {pnl != null && <><dt>Open P&amp;L</dt><dd className={`big-num ${tone(pnl)}`}>{signedRupee(pnl)}</dd></>}
                <dt>Flat by</dt><dd>{plan.flat_by} IST</dd>
              </dl>
            </div>
          )}
          {tm && tm.plan?.symbol === plan?.symbol && <OddsBar win={tm.mc?.p_target} loss={tm.mc?.p_stop} neither={tm.mc?.p_neither} />}
        </Panel>

        <RulesPanel config={files.config.data} />
      </div>

      <div className="grid-2">
        <AlarmPanel alerts={files.alerts.data} alertState={files.alert_state.data} prices={files.prices.data} />

        <Panel title="Watchlist" sub={files.watchlist.data ? `as of ${files.watchlist.data.as_of} · top ${Math.min(8, hits.length)} of ${hits.length}` : 'from the scan'}
               right={<Link to="/results" className="btn btn-ghost btn-sm">See all →</Link>}>
          {hits.length === 0 ? (
            <Empty>No watchlist yet. Run “Scan for setups” before the market opens.</Empty>
          ) : (
            <table className="data compact">
              <thead><tr><th>Stock</th><th>Pattern</th><th className="num">Price</th><th className="num">RSI</th></tr></thead>
              <tbody>
                {hits.slice(0, 8).map((h) => (
                  <tr key={h.symbol}>
                    <td className="sym">{h.symbol.replace('.NS', '')}</td>
                    <td>{h.setups?.map((s) => <Chip key={s} tone="info">{words(s)}</Chip>)}</td>
                    <td className="num">{rupee(h.price)}</td>
                    <td className={`num ${h.rsi >= 70 ? 'down' : h.rsi <= 30 ? 'up' : ''}`}>{h.rsi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </>
  )
}
