import { Check, Copy } from 'lucide-react'
import type { Report } from '@nonce/core'
import { Coded } from './Coded.tsx'
import { useCopied } from './useCopied.ts'

export function StrictPanel({ report, onShow }: { report: Report; onShow: () => void }) {
  const { copied, copy } = useCopied()
  const s = report.strict
  if (!s) return null
  const header = `Content-Security-Policy: ${s.text}`
  const stopped = s.attempts.filter((a) => a.status !== 'allowed').length
  return (
    <section className="panel" id="strict" aria-labelledby="strict-h">
      <h2 id="strict-h" className="panel-title">
        Strict policy
      </h2>
      <div className="panel-body">
        <p>
          Nonces with <code>'strict-dynamic'</code>, plugins and <code>&lt;base&gt;</code> closed, and the page’s other directives kept. <code>https:</code> and <code>'unsafe-inline'</code> are only for old browsers that do not understand nonces; current ones ignore them. Replace the nonce with a fresh random value on every response.
        </p>
        <pre className="header-text mono">{header}</pre>
        <div className="inline-row">
          <button type="button" className="btn btn-ink" onClick={() => copy(header)}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy header'}
          </button>
          <button type="button" className="btn btn-quiet" onClick={onShow}>
            Show it at the door
          </button>
        </div>
        <p className="strict-tally">
          Under it, {stopped} of {s.attempts.length} gatecrashers are turned away.
        </p>
        {s.mustChange.length > 0 ? (
          <>
            <h3 className="sub-title">What the page has to change</h3>
            <ul className="change-list">
              {s.mustChange.map((r, i) => (
                <li key={i}>
                  <span className="mono">{r.resource.note ? `${r.resource.kind}: ${r.resource.note}` : r.resource.raw}</span>
                  <span>
                    <Coded text={changeFor(r.resource.kind, r.checks[0]?.reason ?? '')} />
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>Every script on the page works under it once the server adds the nonce to each script tag.</p>
        )}
        {s.stillBlocked.length > 0 && (
          <p className="hint">
            {s.stillBlocked.length} other {s.stillBlocked.length === 1 ? 'load is' : 'loads are'} still turned away by directives the strict policy keeps from yours: {s.stillBlocked.map((r) => r.resource.raw).join('; ')}.
          </p>
        )}
      </div>
    </section>
  )
}

function changeFor(kind: string, reason: string): string {
  if (kind === 'handler') return 'Move the handler into a script with `addEventListener`; no nonce covers an attribute.'
  if (kind === 'javascript') return 'Replace the `javascript:` URL with a button and a listener.'
  if (kind === 'eval') return "Remove the `eval`, or keep `'unsafe-eval'` knowingly."
  if (kind === 'base') return "The page uses `<base>`: keep `base-uri 'self'`."
  return reason
}
