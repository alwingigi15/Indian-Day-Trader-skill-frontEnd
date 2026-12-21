import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ageFrom, todayISO, useAuth } from '../AuthContext.jsx'
import { AuthCard } from './AuthCard.jsx'
import { Callout, Spinner } from '../components/ui.jsx'

const MIN_AGE = 18
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export default function Register() {
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', dob: '', email: '', password: '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const age = ageFrom(form.dob)                     // filled in automatically from the date of birth
  const dobInFuture = form.dob && form.dob > todayISO()
  const underAge = age !== null && !dobInFuture && age < MIN_AGE

  const problems = []
  if (form.name.trim().length < 2) problems.push('name')
  if (age === null || dobInFuture || underAge) problems.push('dob')
  if (!EMAIL_RE.test(form.email.trim())) problems.push('email')
  if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) problems.push('password')

  const submit = async (e) => {
    e.preventDefault()
    if (problems.length) return
    setError(null)
    setBusy(true)
    try {
      await register({ ...form, name: form.name.trim(), email: form.email.trim() })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Create your account" sub="Trading is for adults only: you must be 18 or older.">
      <form className="auth-form" onSubmit={submit} noValidate>
        <label className="field">
          <span>Full name</span>
          <input autoComplete="name" value={form.name} onChange={set('name')} maxLength={100}
                 placeholder="Your name" autoFocus />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Date of birth</span>
            <input type="date" autoComplete="bday" value={form.dob} onChange={set('dob')}
                   max={todayISO()} min="1900-01-01" />
          </label>
          <label className="field field-age">
            <span>Age</span>
            <input value={age !== null && !dobInFuture ? `${age} years` : ''} readOnly tabIndex={-1}
                   placeholder="Auto" className={underAge ? 'input-bad' : age !== null ? 'input-good' : ''} />
          </label>
        </div>
        {underAge && (
          <Callout tone="bad">
            You are {age}. Only people aged 18 or older can register and trade.
          </Callout>
        )}
        {dobInFuture && <Callout tone="bad">The date of birth cannot be in the future.</Callout>}

        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="email" value={form.email} onChange={set('email')}
                 placeholder="you@example.com" />
        </label>

        <label className="field">
          <span>Password</span>
          <input type="password" autoComplete="new-password" value={form.password} onChange={set('password')}
                 maxLength={128} placeholder="At least 8 characters, with a letter and a number" />
          {form.password && problems.includes('password') && (
            <small className="field-hint warn-text">At least 8 characters, with a letter and a number.</small>
          )}
        </label>

        {error && <Callout tone="bad">{error}</Callout>}

        <button className="btn btn-primary btn-lg" type="submit" disabled={busy || problems.length > 0}>
          {busy && <Spinner />} {underAge ? 'Must be 18+ to register' : 'Create account'}
        </button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthCard>
  )
}
