// How the website talks to the Python server (indian-day-trader-skill/backend/server.py).

const OFFLINE = 'Cannot reach the Python server. In the indian-day-trader-skill folder run: python backend/server.py'
// In local Vite development, use relative URLs so vite.config.js proxies /api
// to the Python server on port 8000. Deployed builds use VITE_API_URL.
const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : 'http://localhost:5000')).replace(/\/$/, '')

async function call(path, options) {
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, { credentials: 'include', ...options })
  } catch {
    throw new Error(OFFLINE)
  }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    window.dispatchEvent(new Event('auth:expired'))     // the session ended: AuthContext shows the login page
  }
  if (!res.ok) {
    // the dev proxy answers 5xx with no JSON when the Python server is not running
    if (res.status >= 500 && !data.error) {
      throw new Error(OFFLINE)
    }
    const err = new Error(data.error || `Server error ${res.status}`)
    err.status = res.status
    throw err
  }
  return data
}

export const getSteps = () => call('/api/steps')
export const getFiles = () => call('/api/files')
export const getStatus = () => call('/api/status')
export const getInfo = () => call('/api/info')
export const runStep = (id, params = {}) =>
  call(`/api/run/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })

const post = (url, body) =>
  call(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

export const getMe = () => call('/api/auth/me')
export const login = (email, password) => post('/api/auth/login', { email, password })
export const register = (form) => post('/api/auth/register', form)
export const logout = () => post('/api/auth/logout', {})
