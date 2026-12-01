// Screen 2: a button for every command, in trading-day order, with the output on the right.

import { useState } from 'react'
import StepCard from '../components/StepCard.jsx'
import Terminal from '../components/Terminal.jsx'
import { Callout, Chip, Panel, Spinner } from '../components/ui.jsx'
import { useFiles } from '../hooks/useFiles.js'
import { useRun } from '../RunContext.jsx'

const GROUP_NOTE = {
  'Before the market': '8:30 to 9:15 IST: get ready',
  'Find the entry': 'from 9:30 IST: wait for a breakout',
  'Plan the trade': 'right after a TRIGGERED',
  'Watch the trade': 'while the trade is open, out by 15:10',
  'Extra research': 'any time',
}

function OneClick({ files }) {
  const { pipeline, steps, runPipeline, pipelineState, running } = useRun()
  const [stop, setStop] = useState('or-mid')
  const [target, setTarget] = useState('2R')
  const ready = files?.entry?.exists
  const title = (id) => steps.find((s) => s.id === id)?.title ?? id

  return (
    <Panel
      className="oneclick"
      title="⚡ Plan the trade in one click"
      sub="After a stock says TRIGGERED: runs the exit plan, time machine, shares, safety check, order slip and alarms in order, and stops at the first problem."
    >
      <div className="oneclick-row">
        <label>
          <span>Stop rule</span>
          <select value={stop} onChange={(e) => setStop(e.target.value)}>
            <option>or-mid</option>
            <option>or-low</option>
          </select>
        </label>
        <label>
          <span>Target</span>
          <select value={target} onChange={(e) => setTarget(e.target.value)}>
            <option>1R</option>
            <option>1.5R</option>
            <option>2R</option>
          </select>
        </label>
        <button className="btn btn-primary btn-lg" disabled={!!running || !ready || !pipeline.length}
                onClick={() => runPipeline({ stop, target })}>
          {pipelineState?.status === 'running' ? <><Spinner /> Running…</> : `▶ Run all ${pipeline.length} steps`}
        </button>
        {!ready && <span className="muted">Needs trader/entry.json: run “Check one stock and save it” first.</span>}
      </div>

      {pipelineState && (
        <div className="chain">
          {pipelineState.ids.map((id, i) => {
            const st = i < pipelineState.index ? 'done'
              : i === pipelineState.index ? (pipelineState.status === 'stopped' ? 'stopped' : pipelineState.status === 'running' ? 'active' : 'done')
              : 'todo'
            return (
              <span key={id} className={`chain-item ${st}`}>
                {st === 'done' ? '✓' : st === 'stopped' ? '✕' : st === 'active' ? <Spinner /> : i + 1} {title(id)}
              </span>
            )
          })}
        </div>
      )}
      {pipelineState?.status === 'stopped' && <Callout tone="bad">Stopped at {pipelineState.message}</Callout>}
      {pipelineState?.status === 'done' && (
        <Callout tone="good">All steps done. Check the order slip in the output, then the Results screen. Nothing was placed.</Callout>
      )}
    </Panel>
  )
}

export default function Steps() {
  const { steps, stepsError, loadSteps, running, runOne, runs, selected, setSelected, clearRuns } = useRun()
  const { files } = useFiles()
  const shown = runs.find((r) => r.key === selected) ?? runs[0]
  const runningTitle = running ? steps.find((s) => s.id === running)?.title : null
  const groups = [...new Set(steps.map((s) => s.group))]
  const lastRunOf = (id) => runs.find((r) => r.id === id)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Run steps</h1>
          <p>Every command is a button. Work from top to bottom: each step saves a file the next one needs.</p>
        </div>
      </div>

      {stepsError && (
        <Callout tone="bad">
          {stepsError} <button className="btn btn-ghost btn-sm" onClick={loadSteps}>Try again</button>
        </Callout>
      )}

      <OneClick files={files} />

      <div className="two-col">
        <div>
          {groups.map((g) => (
            <section key={g} className="step-group">
              <div className="group-head">
                <h2>{g}</h2>
                <span className="muted">{GROUP_NOTE[g]}</span>
              </div>
              {steps.filter((s) => s.group === g).map((s) => (
                <StepCard
                  key={s.id}
                  step={s}
                  number={steps.indexOf(s) + 1}
                  files={files}
                  busy={running !== null}
                  running={running === s.id}
                  lastRun={lastRunOf(s.id)}
                  onRun={runOne}
                />
              ))}
            </section>
          ))}
        </div>

        <aside className="sticky">
          <Terminal run={runningTitle ? null : shown} runningTitle={runningTitle} />

          <Panel
            title="Run log"
            sub="This session · click one to see its output again"
            right={runs.length > 0 && <button className="btn btn-ghost btn-sm" onClick={clearRuns}>Clear</button>}
            className="runlog"
          >
            {runs.length === 0 ? (
              <p className="muted">Nothing run yet.</p>
            ) : (
              <ul>
                {runs.map((r) => (
                  <li key={r.key} className={shown?.key === r.key ? 'active' : ''} onClick={() => setSelected(r.key)}>
                    <span className="mono muted">{r.at}</span>
                    <span className="runlog-title">{r.title}</span>
                    <Chip tone={r.meaning.tone}>{r.meaning.text}</Chip>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </aside>
      </div>
    </>
  )
}
