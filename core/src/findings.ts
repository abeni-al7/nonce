// What is wrong with the policies, worst first. Ways to run injected script are found by
// evaluating the loads an attacker would try, through the same evaluator as the page's own.

import { evaluate, directiveFor, type Result } from './evaluate.ts'
import { kindOf, UNQUOTED } from './match.ts'
import { DEPRECATED, KNOWN, type Policy } from './policy.ts'
import type { Resource } from './resources.ts'

export type Severity = 'bypass' | 'breaks' | 'weak' | 'mistake' | 'note'
export const SEVERITY_ORDER: Severity[] = ['bypass', 'breaks', 'weak', 'mistake', 'note']

export interface Finding {
  id: string
  severity: Severity
  title: string
  detail: string
  /** Policy numbers (1-based) it is about. */
  policies: number[]
  directive?: string
  fix: string
}

/**
 * Hosts that serve attacker-usable script to anyone: JSONP endpoints, or CDNs that publish
 * any npm package or GitHub file. Allow-listing them in script-src lets an attacker load
 * code of their choosing from a host the policy trusts.
 */
export const RISKY_HOSTS: { host: string; path: string; why: string }[] = [
  { host: 'cdn.jsdelivr.net', path: '/npm/', why: 'serves any package on npm and any file on GitHub' },
  { host: 'unpkg.com', path: '/', why: 'serves any package on npm' },
  { host: 'cdnjs.cloudflare.com', path: '/ajax/libs/', why: 'hosts old AngularJS versions whose templates run script' },
  { host: 'ajax.googleapis.com', path: '/ajax/libs/', why: 'hosts old AngularJS versions whose templates run script' },
  { host: 'www.google.com', path: '/', why: 'has JSONP endpoints that call a function the attacker names' },
  { host: 'accounts.google.com', path: '/', why: 'has JSONP endpoints that call a function the attacker names' },
  { host: 'www.googletagmanager.com', path: '/', why: 'runs whatever a Tag Manager container says, and anyone can make a container' },
  { host: 'raw.githubusercontent.com', path: '/', why: 'serves any file in any public repository' },
  { host: 'storage.googleapis.com', path: '/', why: 'serves files from anyone’s bucket' },
  { host: 's3.amazonaws.com', path: '/', why: 'serves files from anyone’s bucket' },
]

const ATTACKER = 'https://attacker.example/x.js'

/** What an attacker who can add HTML to the page tries first, in the order findings use. */
export const ATTEMPTS: Resource[] = [
  { line: 0, kind: 'script', inline: true, raw: 'An injected <script> block' },
  { line: 0, kind: 'script', url: ATTACKER, raw: 'A <script src> on the attacker’s server' },
  { line: 0, kind: 'script', url: 'data:text/javascript,alert(1)', raw: 'A <script src> with a data: URL' },
  { line: 0, kind: 'handler', raw: 'An injected onerror= handler' },
  { line: 0, kind: 'javascript', raw: 'A javascript: link' },
  { line: 0, kind: 'base', url: 'https://attacker.example/', raw: 'An injected <base href>' },
  { line: 0, kind: 'object', url: 'https://attacker.example/x.swf', raw: 'An <object> from the attacker’s server' },
]

/** The attempts decided by the enforced policies; report-only policies stop nothing. */
export function attempts(policies: Policy[], page: string): Result[] {
  const enforced = policies.filter((p) => p.disposition === 'enforce')
  return evaluate(enforced, ATTEMPTS, page)
}

/** Allow-listed hosts that serve attacker-usable script, as attempts of their own. */
export function riskyAttempts(policies: Policy[], page: string): Result[] {
  const enforced = policies.filter((p) => p.disposition === 'enforce')
  if (!enforced.length) return []
  // When any host gets in, naming each risky one adds nothing.
  if (evaluate(enforced, [ATTEMPTS[1]!], page)[0]!.status === 'allowed') return []
  const list: Resource[] = RISKY_HOSTS.map((r) => ({ line: 0, kind: 'script', url: `https://${r.host}${r.path}x.js`, raw: `A script the attacker published on ${r.host}` }))
  return evaluate(enforced, list, page).filter((r) => r.status === 'allowed')
}

const list = (ns: number[]) => (ns.length === 1 ? `policy ${ns[0]}` : `policies ${ns.join(' and ')}`)

export function findings(policies: Policy[], results: Result[], page: string): Finding[] {
  const out: Finding[] = []
  const enforced = policies.filter((p) => p.disposition === 'enforce')
  const all = enforced.map((p) => p.index + 1)

  if (!policies.length) return out
  if (!enforced.length) {
    out.push({
      id: 'report-only',
      severity: 'weak',
      title: 'Nothing is enforced',
      detail: 'Every policy here is report-only: browsers report what would be blocked and load it anyway.',
      policies: policies.map((p) => p.index + 1),
      fix: 'Watch the reports until only your own mistakes are left, fix those, then send the same policy as `Content-Security-Policy`.',
    })
  }

  if (enforced.length) {
    const p = evaluate(enforced, ATTEMPTS, page)
    const ok = (i: number) => p[i]!.status === 'allowed'
    const scriptDirectives = enforced.map((x) => directiveFor(x, 'script-src-elem'))
    if (scriptDirectives.some((d) => !d)) {
      const without = enforced.filter((_, i) => !scriptDirectives[i]).map((x) => x.index + 1)
      if (without.length === enforced.length) {
        out.push({
          id: 'no-script-src',
          severity: 'bypass',
          title: 'Scripts are not restricted at all',
          detail: `No enforced policy sets \`script-src\` or \`default-src\`, so injected script runs whatever else the policy says.`,
          policies: without,
          directive: 'script-src',
          fix: "Add a nonce-based `script-src` (see the strict policy below), or at least `default-src 'self'`.",
        })
      }
    }
    if (!out.some((f) => f.id === 'no-script-src')) {
      if (ok(0)) {
        out.push({
          id: 'unsafe-inline',
          severity: 'bypass',
          title: "Injected inline script runs: `'unsafe-inline'` is in effect",
          detail: `An attacker who can put \`<script>\` into the page gets it run, because ${list(all)} allow inline script without a nonce or hash.`,
          policies: all,
          directive: 'script-src',
          fix: "Give every legitimate inline script a nonce and add `'nonce-…'` to `script-src`; once a nonce is present, browsers ignore `'unsafe-inline'`.",
        })
      }
      if (ok(1)) {
        const by = p[1]!.checks.map((c) => c.matched).filter(Boolean)
        out.push({
          id: 'any-host',
          severity: 'bypass',
          title: `Scripts load from any host: ${[...new Set(by)].map((m) => `\`${m}\``).join(', ')}`,
          detail: 'A source like `*`, `https:` or `http:` in `script-src` allows script from a server the attacker controls, so the allow-list protects nothing.',
          policies: all,
          directive: 'script-src',
          fix: "Remove the wildcard. Name the hosts you load from, or better, use nonces with `'strict-dynamic'`.",
        })
      } else {
        // Allow-listed hosts that serve attacker-usable script.
        for (const r of RISKY_HOSTS) {
          const probe = evaluate(enforced, [{ line: 0, kind: 'script', url: `https://${r.host}${r.path}x.js`, raw: '' }], page)[0]!
          if (probe.status !== 'allowed') continue
          const via = probe.checks.map((c) => c.matched).find(Boolean)
          out.push({
            id: `risky:${r.host}`,
            severity: 'bypass',
            title: `\`${r.host}\` is allowed for scripts, and it ${r.why}`,
            detail: `\`${via}\` in \`script-src\` lets an attacker load code they control from ${r.host}, which the policy trusts.`,
            policies: all,
            directive: 'script-src',
            fix: "Load that library from your own origin, or move to nonces with `'strict-dynamic'`, which ignores host lists in modern browsers.",
          })
        }
      }
      if (ok(2) && !ok(1)) {
        out.push({
          id: 'data-script',
          severity: 'bypass',
          title: '`data:` URLs are allowed for scripts',
          detail: 'An attacker can write the whole script into the URL: `<script src="data:text/javascript,…">`.',
          policies: all,
          directive: 'script-src',
          fix: 'Remove `data:` from `script-src`; it has no legitimate use there.',
        })
      }
      if (ok(3) && !ok(0)) {
        out.push({
          id: 'handlers',
          severity: 'bypass',
          title: 'Injected event handlers run',
          detail: "`script-src-attr` (or its fallback) allows inline handlers such as `onerror=\"…\"`, which an attacker can add to any tag they inject.",
          policies: all,
          directive: 'script-src-attr',
          fix: "Move handlers into script with `addEventListener`, then remove `'unsafe-inline'` from `script-src-attr`.",
        })
      }
    }
    if (ok(5)) {
      const nonced = scriptDirectives.some((d) => d && d.sources.some((s) => /^'nonce-|^'strict-dynamic'$/i.test(s)))
      out.push({
        id: 'base-uri',
        severity: nonced ? 'bypass' : 'weak',
        title: 'An injected `<base>` tag is allowed',
        detail: nonced
          ? 'Without `base-uri`, an attacker can add `<base href="https://attacker.example/">` and every nonced script with a relative `src` loads from their server, nonce and all.'
          : 'Without `base-uri`, an injected `<base>` tag changes where every relative URL on the page points.',
        policies: all,
        directive: 'base-uri',
        fix: "Add `base-uri 'none'` (or `'self'` if the page uses a `<base>` tag). `default-src` does not cover it.",
      })
    }
    if (ok(6)) {
      out.push({
        id: 'object-src',
        severity: 'weak',
        title: "`object-src` is not `'none'`",
        detail: 'Plugins can be loaded from other hosts. Current browsers no longer run Flash, but `<object>` and `<embed>` still load content that can script in some cases.',
        policies: all,
        directive: 'object-src',
        fix: "Add `object-src 'none'`.",
      })
    }
    const headers = enforced.filter((x) => x.delivery === 'header')
    if (headers.length && headers.every((x) => !x.directives.has('frame-ancestors'))) {
      out.push({
        id: 'frame-ancestors',
        severity: 'weak',
        title: 'Any site can frame this page',
        detail: 'No policy sets `frame-ancestors`, and `default-src` does not cover it, so the page can be embedded for clickjacking unless an `X-Frame-Options` header says otherwise.',
        policies: headers.map((x) => x.index + 1),
        directive: 'frame-ancestors',
        fix: "Add `frame-ancestors 'self'` (or `'none'`), listing any sites that are meant to embed the page.",
      })
    }
    const evalPolicies = enforced.filter((x) => directiveFor(x, 'script-src')?.sources.some((s) => s.toLowerCase() === "'unsafe-eval'"))
    if (evalPolicies.length === enforced.length) {
      out.push({
        id: 'unsafe-eval',
        severity: 'weak',
        title: "`'unsafe-eval'` lets strings become code",
        detail: 'Script that reaches `eval`, `new Function` or a string `setTimeout` can turn attacker text into code. Some template libraries need it.',
        policies: evalPolicies.map((x) => x.index + 1),
        directive: 'script-src',
        fix: "Find what needs it (the `eval` lines in the resources) and replace it; `'wasm-unsafe-eval'` is enough for WebAssembly.",
      })
    }
  }

  const blocked = results.filter((r) => r.status === 'blocked')
  if (blocked.length) {
    out.push({
      id: 'breaks',
      severity: 'breaks',
      title: `${blocked.length} of the page’s ${results.length} resources are blocked`,
      detail: blocked
        .slice(0, 4)
        .map((r) => `\`${r.resource.raw.slice(0, 70)}\``)
        .join(', ') + (blocked.length > 4 ? ` and ${blocked.length - 4} more` : '') + '.',
      policies: [...new Set(blocked.flatMap((r) => r.checks.filter((c) => c.outcome === 'blocked' && c.disposition === 'enforce').map((c) => c.policy + 1)))],
      fix: 'Each row in the resources table names the directive that blocks it. Add the source it needs, or a nonce if it is a script.',
    })
  }
  const reported = results.filter((r) => r.status === 'reported')
  if (reported.length) {
    out.push({
      id: 'reported',
      severity: 'note',
      title: `${reported.length} resources would be blocked by the report-only policy`,
      detail: 'They load today and are reported; they will break when the policy is enforced.',
      policies: [...new Set(reported.flatMap((r) => r.checks.filter((c) => c.outcome === 'blocked').map((c) => c.policy + 1)))],
      fix: 'Allow them in the report-only policy first, and enforce once the reports are clean.',
    })
  }

  for (const p of policies) {
    const n = p.index + 1
    for (const ig of p.ignored) {
      out.push({ id: `ignored:${n}:${ig.name}`, severity: 'mistake', title: `\`${ig.name}\` ${ig.why}`, detail: `Policy ${n} (${p.delivery === 'meta' ? '<meta> tag' : p.disposition === 'report' ? 'report-only header' : 'header'}).`, policies: [n], directive: ig.name, fix: 'Remove it, or move it where it has effect.' })
    }
    for (const d of p.directives.values()) {
      if (DEPRECATED[d.name]) {
        out.push({ id: `deprecated:${n}:${d.name}`, severity: 'note', title: `\`${d.name}\` is ${DEPRECATED[d.name]!.split(';')[0]}`, detail: `In policy ${n}: ${DEPRECATED[d.name]}.`, policies: [n], directive: d.name, fix: 'Remove it.' })
        continue
      }
      if (!KNOWN.has(d.name)) {
        out.push({ id: `unknown:${n}:${d.name}`, severity: 'mistake', title: `\`${d.name}\` is not a CSP directive`, detail: `Browsers ignore it in policy ${n}${/src$/.test(d.name) ? '; check the spelling' : ''}.`, policies: [n], directive: d.name, fix: 'Fix the name or remove it.' })
        continue
      }
      const unquoted = d.sources.filter((s) => UNQUOTED.test(s))
      if (unquoted.length) {
        out.push({ id: `unquoted:${n}:${d.name}`, severity: 'mistake', title: `${unquoted.map((s) => `\`${s}\``).join(', ')} in \`${d.name}\` need single quotes`, detail: `Without quotes, browsers read \`${unquoted[0]}\` as a host name, so the keyword has no effect in policy ${n}.`, policies: [n], directive: d.name, fix: `Write \`'${unquoted[0]!.toLowerCase()}'\`.` })
      }
      const bad = d.sources.filter((s) => kindOf(s) === 'unknown' && !UNQUOTED.test(s) && !['report-uri', 'report-to', 'sandbox', 'require-trusted-types-for', 'trusted-types', 'webrtc'].includes(d.name))
      if (bad.length) {
        out.push({ id: `bad-source:${n}:${d.name}`, severity: 'mistake', title: `\`${d.name}\` has sources browsers cannot read: ${bad.slice(0, 3).map((s) => `\`${s}\``).join(', ')}`, detail: `They are ignored in policy ${n}.`, policies: [n], directive: d.name, fix: 'Write hosts as `example.com` or `https://cdn.example.com/path/`, schemes as `https:`.' })
      }
      if (d.sources.length > 1 && d.sources.some((s) => s.toLowerCase() === "'none'")) {
        out.push({ id: `none-mixed:${n}:${d.name}`, severity: 'mistake', title: `\`'none'\` is combined with other sources in \`${d.name}\``, detail: `When other sources are present, \`'none'\` is ignored, so \`${d.name}\` is not closed in policy ${n}.`, policies: [n], directive: d.name, fix: "Use `'none'` alone, or remove it." })
      }
      for (const s of d.sources) {
        const m = /^'nonce-(.+)'$/.exec(s)
        if (m && (m[1]!.length < 16 || /^[a-z]+$/i.test(m[1]!))) {
          out.push({ id: `nonce:${n}`, severity: 'weak', title: 'The nonce looks guessable', detail: `\`${s}\` is short or a plain word. A nonce must be at least 128 random bits, new on every response, or an attacker can reuse it.`, policies: [n], directive: d.name, fix: 'Generate 16 or more random bytes per response, base64-encoded.' })
          break
        }
      }
    }
    if (p.disposition === 'report' && !p.directives.has('report-uri') && !p.directives.has('report-to')) {
      out.push({ id: `no-report:${n}`, severity: 'mistake', title: 'The report-only policy reports nowhere', detail: `Policy ${n} is report-only but has no \`report-uri\` or \`report-to\`, so violations show only in each visitor’s console.`, policies: [n], fix: 'Add `report-to` with a Reporting-Endpoints header, and `report-uri` for older browsers.' })
    }
  }
  return out.sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity))
}
