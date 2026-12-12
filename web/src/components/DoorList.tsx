import { Fragment } from 'react'
import type { Policy, Report, Result } from '@nonce/core'
import { chainOf, chainText, credentialOf, decidingCheck, markOf, policyName } from '../lib/view.ts'
import { Coded } from './Coded.tsx'
import { Band, DoorMark } from './Marks.tsx'

export type ListView = 'written' | 'strict'

interface TableProps {
  results: Result[]
  policies: Policy[]
  attacker?: boolean
  open: number | null
  onOpen: (i: number | null) => void
  caption: string
}

const KIND_WORD: Record<string, string> = {
  handler: 'handler',
  eval: 'eval',
  javascript: 'javascript:',
  'style-attr': 'style attr',
}

function guestText(r: Result, attacker: boolean): { kind: string; what: string } {
  const res = r.resource
  if (attacker) return { kind: res.kind === 'javascript' ? 'link' : res.kind, what: res.raw }
  const kind = KIND_WORD[res.kind] ?? res.kind
  if (res.inline) return { kind, what: `inline${res.note ? `: ${res.note}` : ''}` }
  if (res.url) return { kind: res.dynamic ? `${kind}, added` : kind, what: res.url }
  return { kind, what: res.note ?? '' }
}

/** The door list: one row per load, the line of the policy that decided it, and the door's mark. */
export function DoorTable({ results, policies, attacker = false, open, onOpen, caption }: TableProps) {
  const many = policies.length > 1
  return (
    <div className="door-scroll">
      <table className={`door${attacker ? ' is-attacker' : ''}`}>
        <caption className="visually-hidden">{caption}</caption>
        <colgroup>
          <col className="w-mark" />
          <col />
          <col className="w-line" />
          <col className="w-by" />
          {many && policies.map((p) => <col key={p.index} className="w-policy" />)}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="col-mark">
              Door
            </th>
            <th scope="col">{attacker ? 'Attempt' : 'Load'}</th>
            <th scope="col">Line of the policy</th>
            <th scope="col">Let in by</th>
            {many &&
              policies.map((p) => (
                <th scope="col" key={p.index} className="col-policy" title={policyName(p)}>
                  Policy {p.index + 1}
                  <span className={`col-policy-kind${p.disposition === 'report' ? ' is-report' : ''}`}>{p.disposition === 'enforce' ? 'enforced' : 'report-only'}</span>
                </th>
              ))}
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => {
            const mark = markOf(r.status, attacker)
            const c = decidingCheck(r)
            const p = policies.find((x) => x.index === c?.policy)
            const cred = credentialOf(r.checks.find((x) => x.outcome === 'allowed' && x.matched))
            const g = guestText(r, attacker)
            const isOpen = open === i
            const wrongBand = !attacker && r.resource.nonce && cred !== 'nonce'
            return (
              <tr key={i} className={`row-${mark}${isOpen ? ' is-open' : ''}`}>
                <td className="col-mark">
                  <DoorMark mark={mark} />
                  {many && (
                    <span className="policy-strip" aria-hidden="true">
                      {policies.map((pol) => {
                        const ck = r.checks.find((x) => x.policy === pol.index)
                        const m = !ck ? null : ck.outcome === 'allowed' ? 'in' : pol.disposition === 'report' ? 'noted' : 'away'
                        return (
                          <span key={pol.index}>
                            {pol.index + 1} {m && <DoorMark mark={m} showWord={false} />}
                          </span>
                        )
                      })}
                    </span>
                  )}
                </td>
                <td className="col-guest">
                  <button type="button" className="guest" aria-expanded={isOpen} aria-controls="door-path" onClick={() => onOpen(isOpen ? null : i)}>
                    <span className="guest-kind">{g.kind}</span>
                    <span className="guest-what mono">{g.what}</span>
                  </button>
                  {!attacker && r.resource.url && r.resource.note && <span className="guest-note">{r.resource.note}</span>}
                </td>
                <td className="col-line mono">{c?.directive ? <Chain text={chainText(p, r.effective)} /> : <span className="unset">{r.effective}, not set</span>}</td>
                <td className="col-by">
                  {r.status !== 'allowed' && !(attacker && r.status === 'reported') && !r.checks.find((x) => x.outcome === 'allowed' && x.matched) ? (
                    <span className="by-none">no source</span>
                  ) : cred ? (
                    <Band kind={cred} />
                  ) : (
                    <span className="mono">{r.checks.find((x) => x.matched)?.matched ?? (r.status === 'allowed' ? 'nothing covers it' : '')}</span>
                  )}
                  {wrongBand && <Band kind="nonce" wrong />}
                </td>
                {many &&
                  policies.map((pol) => {
                    const ck = r.checks.find((x) => x.policy === pol.index)
                    const m = !ck ? null : ck.outcome === 'allowed' ? 'in' : pol.disposition === 'report' ? 'noted' : 'away'
                    return (
                      <td key={pol.index} className="col-policy">
                        {m ? <DoorMark mark={m} showWord={false} /> : null}
                      </td>
                    )
                  })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** The chain breaks only between directives, never inside one. */
function Chain({ text }: { text: string }) {
  return (
    <>
      {text.split(' → ').map((name, i) => (
        <Fragment key={name}>
          {i > 0 && ' → '}
          <span className="chain-step">{name}</span>
        </Fragment>
      ))}
    </>
  )
}

/** The opened row, walked line by line through each policy to the line that decided it. */
export function DoorPath({ result, policies, attacker }: { result: Result; policies: Policy[]; attacker: boolean }) {
  const mark = markOf(result.status, attacker)
  const g = guestText(result, attacker)
  return (
    <div className="door-path" id="door-path" aria-live="polite">
      <h3 className="path-title">
        <span className="guest-kind">{g.kind}</span> <span className="mono">{g.what}</span>
      </h3>
      <p className="path-verdict">
        <DoorMark mark={mark} /> {verdictLine(result, attacker)}
      </p>
      <ol className="path-policies">
        {result.checks.map((c) => {
          const p = policies.find((x) => x.index === c.policy)!
          const { steps } = chainOf(p, result.effective)
          return (
            <li key={c.policy} className="path-policy">
              <h4>
                {policyName(p)}
                {p.disposition === 'enforce' ? ', enforced' : ''}
              </h4>
              <ol className="steps">
                {steps.map((s, k) => {
                  const deciding = s.name === c.directive
                  return (
                    <li key={s.name} className={`step${deciding ? ' is-deciding' : ''}${s.set ? '' : ' is-unset'}`}>
                      <span className="step-name mono">{s.name}</span>
                      {s.set ? (
                        <span className="step-sources">
                          {s.sources.length === 0 ? (
                            <span className="mono src">(empty)</span>
                          ) : (
                            s.sources.map((src, j) => (
                              <span key={j} className={`mono src${src === c.matched ? ' is-matched' : ''}`}>
                                {src}
                              </span>
                            ))
                          )}
                        </span>
                      ) : (
                        <span className="step-unset">not in this policy{k < steps.length - 1 ? ', so the door reads the next line' : ''}</span>
                      )}
                    </li>
                  )
                })}
                {!c.directive && <li className="step is-unset">Nothing covers this load here, so this policy lets it in.</li>}
              </ol>
              <p className="path-reason">
                <strong>{c.outcome === 'allowed' ? 'Let in' : p.disposition === 'report' ? 'Would be turned away; written down instead' : 'Turned away'}:</strong> <Coded text={c.reason} />
              </p>
            </li>
          )
        })}
        {result.checks.length === 0 && <li className="path-policy">No enforced policy, so nothing at the door stops it.</li>}
      </ol>
    </div>
  )
}

function verdictLine(r: Result, attacker: boolean): string {
  if (attacker) {
    if (r.status === 'allowed') return 'An attacker who can add HTML to the page gets this past the door.'
    return 'The door stops this attempt.'
  }
  if (r.status === 'allowed') return 'Every enforced policy lets it in.'
  if (r.status === 'reported') return 'Loads today, and the report-only policy writes it down: it would break once that policy is enforced.'
  return 'Blocked: the browser refuses it and logs a violation in the console.'
}

export function DoorList({
  report,
  view,
  onView,
  open,
  onOpen,
}: {
  report: Report
  view: ListView
  onView: (v: ListView) => void
  open: { list: 'page' | 'attacker'; i: number } | null
  onOpen: (o: { list: 'page' | 'attacker'; i: number } | null) => void
}) {
  const strict = view === 'strict' && report.strict
  const policies = strict ? [report.strict!.policy] : report.policies.policies
  const results = strict ? report.strict!.results : report.results
  const tried = strict ? report.strict!.attempts : report.attempts
  const enforced = strict ? [report.strict!.policy] : policies.filter((p) => p.disposition === 'enforce')
  const openPage = open?.list === 'page' ? results[open.i] : undefined
  const openAttacker = open?.list === 'attacker' ? tried[open.i] : undefined
  const inCount = tried.filter((t) => t.status === 'allowed').length
  return (
    <>
      <section className="panel door-panel" id="door" aria-labelledby="door-h">
        <div className="panel-head">
          <h2 id="door-h" className="panel-title">
            At the door
          </h2>
          <div className="seg" role="group" aria-label="Policy to decide with">
            <button type="button" aria-pressed={view === 'written'} className={view === 'written' ? 'is-on' : ''} onClick={() => onView('written')}>
              As written
            </button>
            <button type="button" aria-pressed={view === 'strict'} className={view === 'strict' ? 'is-on' : ''} onClick={() => onView('strict')} disabled={!report.strict}>
              Strict policy
            </button>
          </div>
        </div>
        <p className="panel-intro">
          {strict
            ? 'The same loads under the strict policy, with every script tag in the HTML given the nonce. Rows still turned away are what the page has to change.'
            : 'Every load on the page, decided the way the browser decides it. Open a row to see the lines of the policy the door read.'}
        </p>
        {results.length === 0 ? (
          <p className="panel-intro">The page lists no loads yet. Add them on the left to see each one decided.</p>
        ) : (
          <DoorTable results={results} policies={policies} open={open?.list === 'page' ? open.i : null} onOpen={(i) => onOpen(i === null ? null : { list: 'page', i })} caption="Loads on the page and how the policy decides them" />
        )}
        {openPage && <DoorPath result={openPage} policies={policies} attacker={false} />}
      </section>

      <section className="panel door-panel" id="attempts" aria-labelledby="attempts-h">
        <div className="panel-head">
          <h2 id="attempts-h" className="panel-title">
            Gatecrashers
          </h2>
          <p className={`tally${inCount ? ' is-bad' : ''}`}>{enforced.length === 0 ? 'Nothing is enforced' : inCount ? `${inCount} of ${tried.length} get in` : `All ${tried.length} turned away`}</p>
        </div>
        <p className="panel-intro">What an attacker who can add HTML to the page tries first, put to the same door{strict ? ' under the strict policy' : ''}. Report-only policies stop none of it.</p>
        <DoorTable results={tried} policies={enforced} attacker open={open?.list === 'attacker' ? open.i : null} onOpen={(i) => onOpen(i === null ? null : { list: 'attacker', i })} caption="Attacks tried against the enforced policies" />
        {openAttacker && <DoorPath result={openAttacker} policies={enforced} attacker />}
      </section>
    </>
  )
}
