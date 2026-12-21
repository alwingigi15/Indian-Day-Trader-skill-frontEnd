// The centred card used by the Login and Register screens.

import { Logo } from '../components/ui.jsx'

export function AuthCard({ title, sub, children }) {
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-brand">
          <Logo size={36} />
          <div>
            <div className="brand-name">Indian Day Trader</div>
            <div className="brand-sub">NSE · intraday · practice desk</div>
          </div>
        </div>
        <h1 className="auth-title">{title}</h1>
        {sub && <p className="auth-sub">{sub}</p>}
        {children}
      </div>
    </div>
  )
}
