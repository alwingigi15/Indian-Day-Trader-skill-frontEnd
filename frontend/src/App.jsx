import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Steps from './pages/Steps.jsx'
import Results from './pages/Results.jsx'
import NotFound from './pages/NotFound.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import { Logo, Spinner } from './components/ui.jsx'
import { useClock } from './hooks/useClock.js'
import { RunProvider, useRun } from './RunContext.jsx'
import { useAuth } from './AuthContext.jsx'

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

// Not logged in: only the Login and Register screens. Logged in: the trading desk.
export default function App() {
  const { user, checking, serverError, retry } = useAuth()
  const location = useLocation()

  if (checking && !user) {
    return <div className="auth-wrap"><Spinner /></div>
  }
  if (!user) {
    return (
      <>
        {serverError && (
          <div className="auth-banner">
            {serverError} <button className="btn btn-ghost btn-sm" onClick={retry}>Try again</button>
          </div>
        )}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" replace state={{ from: location.pathname }} />} />
        </Routes>
      </>
    )
  }
  return (
    <RunProvider>
      <Desk />
    </RunProvider>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  return (
    <span className="user-menu">
      <span className="user-avatar" aria-hidden="true">{user.name.trim()[0]?.toUpperCase()}</span>
      <span className="user-name" title={user.email}>{user.name}</span>
      <button className="btn btn-ghost btn-sm" onClick={logout}>Log out</button>
    </span>
  )
}

function Desk() {
  const clock = useClock()
  const { running, steps } = useRun()
  const location = useLocation()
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
          <UserMenu />
        </div>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/steps" element={<Steps />} />
          <Route path="/results" element={<Results />} />
          <Route path="/login" element={<Navigate to={location.state?.from || '/'} replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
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
