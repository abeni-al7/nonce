// Decides, as a browser implementing CSP Level 3 would, whether each resource loads under each policy.

import { HASH, kindOf, NONCE, parseUrl, urlMatches, type Url } from './match.ts'
import type { Directive, Policy } from './policy.ts'
import type { Kind, Resource } from './resources.ts'

/** The directive fallback lists (CSP3 §6.8.3). Navigation directives have none. */
export const FALLBACK: Record<string, string[]> = {
  'script-src-elem': ['script-src-elem', 'script-src', 'default-src'],
  'script-src-attr': ['script-src-attr', 'script-src', 'default-src'],
  'script-src': ['script-src', 'default-src'],
  'style-src-elem': ['style-src-elem', 'style-src', 'default-src'],
  'style-src-attr': ['style-src-attr', 'style-src', 'default-src'],
  'worker-src': ['worker-src', 'child-src', 'script-src', 'default-src'],
  'frame-src': ['frame-src', 'child-src', 'default-src'],
  'img-src': ['img-src', 'default-src'],
  'font-src': ['font-src', 'default-src'],
  'connect-src': ['connect-src', 'default-src'],
  'media-src': ['media-src', 'default-src'],
  'object-src': ['object-src', 'default-src'],
  'manifest-src': ['manifest-src', 'default-src'],
  'form-action': ['form-action'],
  'base-uri': ['base-uri'],
}

export const EFFECTIVE: Record<Kind, string> = {
  script: 'script-src-elem',
  javascript: 'script-src-elem',
  handler: 'script-src-attr',
  eval: 'script-src',
  style: 'style-src-elem',
  'style-attr': 'style-src-attr',
  img: 'img-src',
  font: 'font-src',
  connect: 'connect-src',
  media: 'media-src',
  object: 'object-src',
  frame: 'frame-src',
  worker: 'worker-src',
  manifest: 'manifest-src',
  form: 'form-action',
  base: 'base-uri',
}

export type Outcome = 'allowed' | 'blocked'

export interface Check {
  policy: number
  disposition: Policy['disposition']
  /** The directive that decided, or null when none in the chain is set. */
  directive: string | null
  outcome: Outcome
  /** The source expression that allowed it, when one did. */
  matched?: string
  reason: string
}

export type Status = 'allowed' | 'blocked' | 'reported'

export interface Result {
  resource: Resource
  effective: string
  status: Status
  checks: Check[]
}

export function directiveFor(p: Policy, effective: string): Directive | undefined {
  for (const name of FALLBACK[effective] ?? [effective]) {
    const d = p.directives.get(name)
    if (d) return d
  }
  return undefined
}

const has = (d: Directive, kw: string) => d.sources.some((s) => s.toLowerCase() === kw)
const nonces = (d: Directive) => d.sources.filter((s) => NONCE.test(s)).map((s) => s.slice(7, -1))
const hashes = (d: Directive) => d.sources.filter((s) => HASH.test(s)).map((s) => s.slice(1, -1))
const isScript = (effective: string) => effective.startsWith('script-src') || effective === 'worker-src'

/** CSP3 §6.7.3.3: 'unsafe-inline' counts only when no nonce, hash or (for scripts) 'strict-dynamic' is present. */
export function inlineAllowedByKeyword(d: Directive, effective: string): { ok: boolean; why: string } {
  if (!has(d, "'unsafe-inline'")) return { ok: false, why: `\`${d.name}\` has no 'unsafe-inline'` }
  if (nonces(d).length || hashes(d).length) return { ok: false, why: `'unsafe-inline' is ignored because \`${d.name}\` also has a nonce or hash` }
  if (isScript(effective) && has(d, "'strict-dynamic'")) return { ok: false, why: `'unsafe-inline' is ignored because \`${d.name}\` has 'strict-dynamic'` }
  return { ok: true, why: "'unsafe-inline'" }
}

function check(p: Policy, r: Resource, effective: string, page: Url): Omit<Check, 'policy' | 'disposition'> {
  const d = directiveFor(p, effective)
  if (!d) return { directive: null, outcome: 'allowed', reason: `no \`${effective}\`${(FALLBACK[effective] ?? []).length > 1 ? ' or fallback' : ''} in this policy` }
  const allow = (matched: string, reason: string) => ({ directive: d.name, outcome: 'allowed' as const, matched, reason })
  const block = (reason: string) => ({ directive: d.name, outcome: 'blocked' as const, reason })
  const sources = d.sources.filter((s) => s.toLowerCase() !== "'none'" || d.sources.length === 1)
  if (d.sources.length === 1 && d.sources[0]!.toLowerCase() === "'none'") return block(`\`${d.name} 'none'\``)
  if (!d.sources.length) return block(`\`${d.name}\` is empty, which means 'none'`)

  const nonceMatch = r.nonce && nonces(d).includes(r.nonce)
  const hashMatch = r.hash && hashes(d).some((h) => h.toLowerCase() === r.hash!.toLowerCase())

  switch (r.kind) {
    case 'eval':
      return has(d, "'unsafe-eval'") ? allow("'unsafe-eval'", "'unsafe-eval'") : block(`\`${d.name}\` has no 'unsafe-eval'`)
    case 'handler':
    case 'javascript':
    case 'style-attr': {
      const k = inlineAllowedByKeyword(d, effective)
      if (k.ok) return allow("'unsafe-inline'", k.why)
      if (hashMatch && has(d, "'unsafe-hashes'")) return allow(`'${r.hash}'`, "its hash, with 'unsafe-hashes'")
      return block(k.why + (r.kind === 'handler' ? '; nonces never apply to event handlers' : ''))
    }
  }

  if (r.inline) {
    if (nonceMatch) return allow(`'nonce-${r.nonce}'`, 'its nonce')
    if (hashMatch) return allow(`'${r.hash}'`, 'its hash')
    const k = inlineAllowedByKeyword(d, effective)
    if (k.ok) return allow("'unsafe-inline'", k.why)
    return block(r.nonce ? `its nonce is not in \`${d.name}\`; ${k.why}` : k.why)
  }

  // A URL load.
  if ((r.kind === 'script' || r.kind === 'style') && nonceMatch) return allow(`'nonce-${r.nonce}'`, 'its nonce')
  const strict = isScript(effective) && has(d, "'strict-dynamic'")
  if (strict) {
    // Workers and scripts added at run time are not parser-inserted, so a trusted script may load them.
    if (r.dynamic || r.kind === 'worker') return allow("'strict-dynamic'", "added by a trusted script, which 'strict-dynamic' allows")
    return block("with 'strict-dynamic', host and scheme sources are ignored; a script in the HTML needs a nonce or hash")
  }
  const url = r.url ? parseUrl(r.url) : null
  if (!url) return block(`\`${r.url}\` is not a URL`)
  for (const s of sources) {
    const k = kindOf(s)
    if ((k === 'host' || k === 'scheme' || k === 'star' || s.toLowerCase() === "'self'") && urlMatches(s, url, page)) return allow(s, `matches \`${s}\``)
  }
  const where = url.host ? `${url.scheme}://${url.host}${url.port && url.port !== '443' && url.port !== '80' ? `:${url.port}` : ''}` : `a ${url.scheme}: URL`
  return block(`no source in \`${d.name}\` matches ${where}`)
}

export function evaluate(policies: Policy[], resources: Resource[], pageUrl: string): Result[] {
  const page = parseUrl(pageUrl) ?? parseUrl('https://example.com/')!
  return resources.map((r) => {
    const effective = EFFECTIVE[r.kind]
    const checks: Check[] = policies.map((p) => ({ policy: p.index, disposition: p.disposition, ...check(p, r, effective, page) }))
    const blocked = checks.some((c) => c.disposition === 'enforce' && c.outcome === 'blocked')
    const reported = checks.some((c) => c.disposition === 'report' && c.outcome === 'blocked')
    return { resource: r, effective, status: blocked ? 'blocked' : reported ? 'reported' : 'allowed', checks }
  })
}
