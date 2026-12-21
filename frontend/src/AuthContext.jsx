// Who is logged in. Asks the server once at start, and drops back to the login page
// whenever the server says the session has ended (api.js fires 'auth:expired').

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as api from './api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const [serverError, setServerError] = useState(null)

  const check = useCallback(() => {
    setChecking(true)
    api.getMe()
      .then((d) => { setUser(d.user); setServerError(null) })
      .catch((e) => { setUser(null); setServerError(e.status === 401 ? null : e.message) })
      .finally(() => setChecking(false))
  }, [])

  useEffect(() => {
    check()
    const expired = () => setUser(null)
    window.addEventListener('auth:expired', expired)
    return () => window.removeEventListener('auth:expired', expired)
  }, [check])

  const login = async (email, password) => setUser((await api.login(email, password)).user)
  const register = async (form) => setUser((await api.register(form)).user)
  const logout = async () => {
    try { await api.logout() } finally { setUser(null) }
  }

  return (
    <AuthContext.Provider value={{ user, checking, serverError, retry: check, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Age in whole years on today's date, from a "YYYY-MM-DD" string. null if the date is not valid.
export function ageFrom(dob) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob || '')
  if (!m) return null
  const [y, mo, d] = [+m[1], +m[2], +m[3]]
  const now = new Date()
  let age = now.getFullYear() - y
  if (now.getMonth() + 1 < mo || (now.getMonth() + 1 === mo && now.getDate() < d)) age -= 1
  return age
}

// Today as "YYYY-MM-DD" in local time (for the date picker's max).
export function todayISO() {
  const n = new Date()
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
}
