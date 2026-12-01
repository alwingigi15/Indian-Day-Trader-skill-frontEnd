import { NavLink, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Steps from './pages/Steps.jsx'
import Results from './pages/Results.jsx'
import NotFound from './pages/NotFound.jsx'
import { Logo, Spinner } from './components/ui.jsx'
import { useClock } from './hooks/useClock.js'
import { useRun } from './RunContext.jsx'

function MarketPill() {
  const { status, statusError } = useRun()
  if (statusError) return <span className="pill offline">● Server offline</span>
  if (!status) return <span className="pill">● Checking…</span>
  return (
    <span className={`pill ${status.open ? 'open' : 'closed'}`} title={status.reason}>
      <span className="pulse" /> NSE {status.open ? 'OPEN' : 'CLOSED'}
    </span>
  )
}

export default function App() {
  const clock = useClock()
  const { running, steps } = useRun()
  const runningTitle = running ? steps.find((s) => s.id === running)?.title : null

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <Logo />
          <div>
            <div className="brand-name">Indian Day Trader</div>
            <div className="brand-sub">NSE · intraday · practice desk</div>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/steps">Run steps</NavLink>
          <NavLink to="/results">Results</NavLink>
        </nav>

        <div className="topbar-right">
          {runningTitle && <span className="pill running"><Spinner /> {runningTitle}</span>}
          <MarketPill />
          <span className="clock">{clock} <small>IST</small></span>
          <span className="paper">PAPER</span>
        </div>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/steps" element={<Steps />} />
          <Route path="/results" element={<Results />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        Practice software that reads public data and does arithmetic. Not financial advice. Nothing is ever
        bought or sold by this site: you place every order yourself in your broker's app.
      </footer>
    </div>
  )
}
