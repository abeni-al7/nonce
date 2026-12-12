import { INPUT_LIMIT, RESOURCE_LIMIT, type Report } from '@nonce/core'
import { policyName } from '../lib/view.ts'

export function PolicyPanel({ text, report, onText }: { text: string; report: Report; onText: (v: string) => void }) {
  const problems = report.policies.problems
  return (
    <section className="panel p-policy" aria-labelledby="policy-h">
      <h2 id="policy-h" className="panel-title">
        Policy
      </h2>
      <div className="panel-body">
        <label className="field-label" htmlFor="policy-input">
          Response headers or a <code>&lt;meta&gt;</code> tag
        </label>
        <textarea
          id="policy-input"
          className="code-input policy-input"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          maxLength={INPUT_LIMIT}
          value={text}
          onChange={(e) => onText(e.target.value)}
          placeholder={"Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…'"}
          aria-describedby="policy-hint"
        />
        <p id="policy-hint" className="hint">
          Paste every <code>Content-Security-Policy</code> and <code>-Report-Only</code> header the page gets, one per line, or a bare policy. Other headers are skipped.
        </p>
        {problems.length > 0 && (
          <ul className="problems" aria-label="Problems reading the policy">
            {problems.slice(0, 6).map((p, i) => (
              <li key={i}>
                <span className="mono">line {p.line}</span> {p.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function PagePanel({ text, report, onText }: { text: string; report: Report; onText: (v: string) => void }) {
  const problems = report.resources.problems
  return (
    <section className="panel p-page" aria-labelledby="page-h">
      <h2 id="page-h" className="panel-title">
        What the page loads
      </h2>
      <div className="panel-body">
        <label className="field-label" htmlFor="page-input">
          One load per line, after the page’s own URL
        </label>
        <textarea
          id="page-input"
          className="code-input page-input"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          maxLength={INPUT_LIMIT}
          value={text}
          onChange={(e) => onText(e.target.value)}
          placeholder={'page https://example.com/\nscript /app.js\nscript inline nonce=…'}
          aria-describedby="page-key"
        />
        <details className="syntax" id="page-key">
          <summary>How to write a line</summary>
          <dl>
            <div>
              <dt className="mono">page https://…</dt>
              <dd>The page itself, which is what <code>'self'</code> means.</dd>
            </div>
            <div>
              <dt className="mono">script /app.js</dt>
              <dd>A script tag; also style, img, font, connect, media, object, frame, worker, manifest, form, base.</dd>
            </div>
            <div>
              <dt className="mono">script inline nonce=abc</dt>
              <dd>An inline block, with its nonce or <code>hash=sha256-…</code> if it has one.</dd>
            </div>
            <div>
              <dt className="mono">script dynamic https://…</dt>
              <dd>Added at run time by a script already on the page.</dd>
            </div>
            <div>
              <dt className="mono">handler onclick</dt>
              <dd>An inline event handler; also <code>eval</code>, <code>javascript</code> and <code>style attr</code>.</dd>
            </div>
          </dl>
          <p>Anything after <code> #</code> is a note. Up to {RESOURCE_LIMIT} lines are checked.</p>
        </details>
        {problems.length > 0 && (
          <ul className="problems" aria-label="Problems reading the page">
            {problems.slice(0, 6).map((p, i) => (
              <li key={i}>
                <span className="mono">line {p.line}</span> {p.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export function PoliciesSummary({ report }: { report: Report }) {
  return (
    <section className="panel p-summary" aria-labelledby="summary-h">
      <h2 id="summary-h" className="panel-title">
        Policies the browser sees
      </h2>
      <ol className="policy-list">
        {report.policies.policies.map((p) => (
          <li key={p.index}>
            <span className="policy-name">{policyName(p)}</span>
            <span className={`enforce${p.disposition === 'report' ? ' is-report' : ''}`}>{p.disposition === 'enforce' ? 'enforced' : 'reports only'}</span>
            <span className="policy-facts">
              {p.directives.size} {p.directives.size === 1 ? 'directive' : 'directives'}{p.ignored.length > 0 ? `, ${p.ignored.length} ignored` : ''}
            </span>
          </li>
        ))}
      </ol>
      {report.policies.policies.length > 1 && <p className="hint panel-foot">A load must pass every enforced policy. Report-only policies let it in and write it down.</p>}
    </section>
  )
}
