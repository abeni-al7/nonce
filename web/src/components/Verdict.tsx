import { VERDICT_TEXT, type Finding, type Report, type Severity } from '@nonce/core'
import { Coded } from './Coded.tsx'

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const n = (s: string) => report.results.filter((r) => r.status === s).length
  const got = report.attempts.filter((a) => a.status === 'allowed').length
  const facts: [string, string, boolean][] = [
    ['Let in', String(n('allowed')), false],
    ['Turned away', String(n('blocked')), n('blocked') > 0],
    ['Written down', String(n('reported')), false],
    ['Gatecrashers in', `${got} of ${report.attempts.length}`, got > 0],
  ]
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <dl className="verdict-facts">
        {facts.map(([k, val, bad]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className={`mono${bad ? ' is-bad' : ''}`}>{val}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const SEVERITY_WORD: Record<Severity, string> = {
  bypass: 'Bypass',
  breaks: 'Breaks the page',
  weak: 'Weak',
  mistake: 'Mistake',
  note: 'Note',
}

export function Findings({ findings, lit }: { findings: Finding[]; lit: number | null }) {
  return (
    <section className="panel" id="findings" aria-labelledby="findings-h">
      <h2 id="findings-h" className="panel-title">
        Findings <span className="count">{findings.length}</span>
      </h2>
      {findings.length === 0 ? (
        <p className="panel-intro">Nothing to fix: injected script is turned away and the page’s own loads get in.</p>
      ) : (
        <ol className="findings">
          {findings.map((f, i) => (
            <li key={f.id} id={`finding-${i + 1}`} className={lit === i + 1 ? 'is-lit' : ''}>
              <p className="finding-head">
                <span className="finding-n mono">F{i + 1}</span>
                <span className={`sev sev-${f.severity}`}>{SEVERITY_WORD[f.severity]}</span>
                <strong>
                  <Coded text={f.title} />
                </strong>
              </p>
              <p>
                <Coded text={f.detail} />
              </p>
              <p className="fix">
                <strong>Fix</strong> <Coded text={f.fix} />
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
