// Small helpers to show numbers the Indian way.

export const rupee = (x, digits = 2) =>
  x == null || Number.isNaN(Number(x))
    ? '–'
    : '₹' + Number(x).toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export const signedRupee = (x) => (x == null ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '') + rupee(Math.abs(x)))

export const pct = (x, digits = 1) => (x == null ? '–' : (x * 100).toFixed(digits) + '%')

export const num = (x) => (x == null ? '–' : Number(x).toLocaleString('en-IN'))

export const rValue = (x) => (x == null ? '–' : (x > 0 ? '+' : '') + Number(x).toFixed(2) + 'R')

// Today's date in India (YYYY-MM-DD), whatever the computer's own time zone is
export const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })

export const clockIST = () =>
  new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' })

export const tone = (x) => (x > 0 ? 'up' : x < 0 ? 'down' : '')

// "bull_flag" -> "Bull flag"
export const words = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replaceAll('_', ' ') : '')
