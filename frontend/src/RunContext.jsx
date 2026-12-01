// Shared state for the whole site: the buttons, the market status, every run and its output.
// It lives above the screens, so a running step keeps going when you switch screens.

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { getStatus, getSteps, runStep } from './api.js'

const RunContext = createContext(null)
export const useRun = () => useContext(RunContext)

const timeIST = (d) => d.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata' })

export function meaningOf(step, code) {
  return (
    step?.codes?.[String(code)] ??
    (code === 0 ? { text: 'Done', tone: 'good' } : { text: `Finished with code ${code}: read the output`, tone: 'warn' })
  )
}

export function RunProvider({ children }) {
  const [steps, setSteps] = useState([])
  const [pipeline, setPipeline] = useState([])
  const [stepsError, setStepsError] = useState(null)
  const [runs, setRuns] = useState([])              // newest first
  const [selected, setSelected] = useState(null)    // which run the terminal shows
  const [running, setRunning] = useState(null)      // the step id running now
  const [pipelineState, setPipelineState] = useState(null)
  const [version, setVersion] = useState(0)         // goes up after every run: screens reload the files
  const [status, setStatus] = useState(null)
  const [statusError, setStatusError] = useState(null)
  const [autoAlarms, setAutoAlarms] = useState(false)
  const [lastAuto, setLastAuto] = useState(null)
  const busy = useRef(false)

  const loadSteps = useCallback(() => {
    getSteps()
      .then((d) => { setSteps(d.steps); setPipeline(d.pipeline); setStepsError(null) })
      .catch((e) => setStepsError(e.message))
  }, [])

  const loadStatus = useCallback(() => {
    getStatus()
      .then((s) => { setStatus(s); setStatusError(null) })
      .catch((e) => setStatusError(e.message))
  }, [])

  useEffect(() => { loadSteps() }, [loadSteps])
  useEffect(() => {
    loadStatus()
    const timer = setInterval(loadStatus, 60000)          // market status every minute
    return () => clearInterval(timer)
  }, [loadStatus])

  // Run one step and remember its output. quiet = do not switch the terminal to it.
  const exec = useCallback(async (step, params, quiet = false) => {
    const started = new Date()
    let run
    try {
      const r = await runStep(step.id, params)
      run = { ...r, meaning: meaningOf(step, r.exit_code) }
    } catch (e) {
      run = { error: e.message, meaning: { text: 'Did not run', tone: 'bad' } }
    }
    run = { ...run, key: `${step.id}-${started.getTime()}`, id: step.id, title: step.title, at: timeIST(started) }
    setRuns((list) => [run, ...list].slice(0, 40))
    if (!quiet) setSelected(run.key)
    setVersion((v) => v + 1)
    return run
  }, [])

  const runOne = useCallback(async (step, params = {}, quiet = false) => {
    if (busy.current || !step) return null
    busy.current = true
    setRunning(step.id)
    try {
      return await exec(step, params, quiet)
    } finally {
      busy.current = false
      setRunning(null)
    }
  }, [exec])

  // "Plan the trade in one click": exit -> time machine -> shares -> safety -> slip -> alarms.
  // Stops at the first step that did not work (or a BLOCK from the safety check).
  const runPipeline = useCallback(async (params = {}) => {
    if (busy.current) return
    busy.current = true
    const ids = pipeline
    try {
      for (let i = 0; i < ids.length; i++) {
        const step = steps.find((s) => s.id === ids[i])
        setPipelineState({ ids, index: i, status: 'running' })
        setRunning(step.id)
        const run = await exec(step, params)
        const ok = !run.error && (run.exit_code === 0 || step.id === 'ticket')   // a not-ready slip is still shown
        if (!ok) {
          setPipelineState({ ids, index: i, status: 'stopped', message: `${step.title}: ${run.meaning.text}` })
          return
        }
      }
      setPipelineState({ ids, index: ids.length, status: 'done' })
    } finally {
      busy.current = false
      setRunning(null)
    }
  }, [pipeline, steps, exec])

  // Auto-check the alarms every 2 minutes while switched on
  useEffect(() => {
    if (!autoAlarms) return undefined
    const step = steps.find((s) => s.id === 'alerts_check')
    if (!step) return undefined
    const tick = async () => {
      if (busy.current) return
      await runOne(step, {}, true)
      setLastAuto(timeIST(new Date()))
    }
    tick()
    const timer = setInterval(tick, 120000)
    return () => clearInterval(timer)
  }, [autoAlarms, steps, runOne])

  const value = {
    steps, pipeline, stepsError, loadSteps,
    runs, selected, setSelected, clearRuns: () => { setRuns([]); setSelected(null) },
    running, runOne, runPipeline, pipelineState,
    version, status, statusError, loadStatus,
    autoAlarms, setAutoAlarms, lastAuto,
  }
  return <RunContext.Provider value={value}>{children}</RunContext.Provider>
}
