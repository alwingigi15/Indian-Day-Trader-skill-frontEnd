// One button card: number, title, simple explanation, inputs, the real command and the Run button.
// The button is locked until the files it needs exist, so the steps can't be run in the wrong order.

import { useState } from 'react'
import { Chip, Spinner } from './ui.jsx'
import { freshness } from '../hooks/useFiles.js'

export default function StepCard({ step, number, files, busy, running, lastRun, onRun }) {
  const [params, setParams] = useState(() =>
    Object.fromEntries(step.inputs.map((i) => [i.name, i.default || ''])),
  )
  const set = (name, value) => setParams((p) => ({ ...p, [name]: value }))

  const missing = files ? step.needs.filter((key) => !files[key]?.exists) : []
  const createdKey = files && step.creates ? Object.keys(files).find((k) => files[k].file === step.creates) : null
  const state = createdKey ? freshness(files[createdKey]) : null
  const needsSymbol = step.inputs.some((i) => i.name === 'symbol') && !params.symbol?.trim()
  const locked = missing.length > 0
  // the real command, with what you typed filled in
  const command = step.inputs.reduce(
    (cmd, i) => cmd.replaceAll(`{${i.name}}`, params[i.name]?.trim() || `<${i.label.toLowerCase()}>`),
    step.command,
  )

  return (
    <article className={`step-card ${running ? 'is-running' : ''} ${locked ? 'is-locked' : ''}`}>
      <div className="step-top">
        <span className="step-num">{number}</span>
        <div className="step-heading">
          <h3>{step.title}</h3>
          <p>{step.explain}</p>
        </div>
        {state === 'today' && <Chip tone="good">done today</Chip>}
        {state === 'old' && <Chip tone="warn">old result</Chip>}
        {!state && lastRun && <Chip tone={lastRun.meaning.tone}>{lastRun.meaning.text}</Chip>}
      </div>

      {step.inputs.length > 0 && (
        <div className="step-inputs">
          {step.inputs.map((i) => (
            <label key={i.name}>
              <span>{i.label}</span>
              {i.choices ? (
                <select value={params[i.name]} onChange={(e) => set(i.name, e.target.value)}>
                  {i.choices.map((c) => <option key={c}>{c}</option>)}
                </select>
              ) : (
                <input
                  value={params[i.name]}
                  placeholder={i.placeholder}
                  onChange={(e) => set(i.name, e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && !busy && !locked && !needsSymbol && onRun(step, params)}
                />
              )}
            </label>
          ))}
        </div>
      )}

      {locked && (
        <p className="step-lock">🔒 Do an earlier step first: <b>{missing.map((m) => files[m].file).join(', ')}</b> is missing.</p>
      )}

      <div className="step-foot">
        <code className="cmd" title={command}>{command}</code>
        <button className="btn btn-primary" disabled={busy || locked || needsSymbol} onClick={() => onRun(step, params)}>
          {running ? <><Spinner /> Running</> : '▶ Run'}
        </button>
      </div>
      {step.creates && <div className="step-saves">Saves <code>{step.creates}</code></div>}
    </article>
  )
}
