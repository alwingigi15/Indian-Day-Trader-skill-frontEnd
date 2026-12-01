// The black box that shows exactly what the tool printed, like the terminal.
// Words like TRIGGERED / PASS turn green, BLOCK / EXPIRED turn red.

import { useState } from 'react'
import { Chip, Spinner } from './ui.jsx'

const GOOD = /\b(TRIGGERED|PASS|READY|OPEN|Wrote)\b/
const BAD = /\b(BLOCK|BLOCKED|EXPIRED|CLOSED|ERROR|Error|Traceback|NOT READY)\b|^\w+\.py: /
const WARN = /\b(WAITING|Note:|RANG|RINGS?)\b/

function lineTone(line) {
  if (BAD.test(line)) return 'down'
  if (GOOD.test(line)) return 'up'
  if (WARN.test(line)) return 'warn-text'
  return ''
}

function Colored({ text }) {
  return text.split('\n').map((line, i) => (
    <span key={i} className={lineTone(line)}>
      {line}
      {'\n'}
    </span>
  ))
}

export default function Terminal({ run, runningTitle }) {
  const [copied, setCopied] = useState(false)
  const text = run ? [run.stdout, run.stderr].filter(Boolean).join('\n') : ''

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text || run?.error || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked: ignore */
    }
  }

  return (
    <div className="terminal">
      <div className="terminal-head">
        <span className="dots"><i /><i /><i /></span>
        <span className="terminal-title">{runningTitle ? `Running: ${runningTitle}` : run ? run.title : 'Output'}</span>
        {run && !runningTitle && <Chip tone={run.meaning.tone} dot>{run.meaning.text}</Chip>}
        {run && !runningTitle && (
          <button className="btn btn-ghost btn-sm" onClick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
        )}
      </div>

      {run && !runningTitle && !run.error && (
        <div className="terminal-meta">
          <span className="prompt">$</span> {run.command}
          <span className="muted"> · {run.seconds}s · exit {run.exit_code} · {run.at} IST</span>
        </div>
      )}

      <pre className="terminal-body">
        {runningTitle ? (
          <span className="muted"><Spinner /> Working… a scan of ~500 stocks can take a few minutes.</span>
        ) : !run ? (
          <span className="muted">Click a Run button. The output appears here, exactly as in the terminal.</span>
        ) : run.error ? (
          <span className="down">{run.error}</span>
        ) : text ? (
          <Colored text={text} />
        ) : (
          <span className="muted">(the tool printed nothing)</span>
        )}
      </pre>
    </div>
  )
}
