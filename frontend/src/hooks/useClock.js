import { useEffect, useState } from 'react'
import { clockIST } from '../format.js'

// The India time, ticking every second
export function useClock() {
  const [now, setNow] = useState(clockIST)
  useEffect(() => {
    const timer = setInterval(() => setNow(clockIST()), 1000)
    return () => clearInterval(timer)
  }, [])
  return now
}
