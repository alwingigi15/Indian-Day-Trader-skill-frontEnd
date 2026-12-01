// Loads the trader/*.json files. Reloads by itself after every run and every minute.

import { useCallback, useEffect, useState } from 'react'
import { getFiles } from '../api.js'
import { useRun } from '../RunContext.jsx'
import { todayIST } from '../format.js'

export function useFiles() {
  const { version } = useRun()
  const [files, setFiles] = useState(null)
  const [error, setError] = useState(null)

  const refresh = useCallback(() => {
    getFiles()
      .then((f) => { setFiles(f); setError(null) })
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => { refresh() }, [refresh, version])
  useEffect(() => {
    const timer = setInterval(refresh, 60000)
    return () => clearInterval(timer)
  }, [refresh])

  return { files, error, refresh }
}

// 'today' = saved today, 'old' = saved on an earlier day, 'none' = not saved yet
export function freshness(file) {
  if (!file?.exists) return 'none'
  return file.updated?.startsWith(todayIST()) ? 'today' : 'old'
}
