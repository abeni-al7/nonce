// The strict policy: nonces with 'strict-dynamic', no plugins, no <base>, and the page's other
// directives kept. Replayed on the same resources, with every script tag in the HTML given the nonce.

import { evaluate, type Result } from './evaluate.ts'
import { ATTEMPTS } from './findings.ts'
import { parsePolicy, type Policy } from './policy.ts'
import type { Resource } from './resources.ts'

export const NONCE_PLACEHOLDER = 'R4nd0mPerResp0nse'

const SCRIPT = new Set(['script-src', 'script-src-elem', 'script-src-attr'])

export interface Strict {
  text: string
  policy: Policy
  results: Result[]
  /** Scripts, handlers and eval the page must change to work under it. */
  mustChange: Result[]
  /** Other loads its kept directives still block, as they did before. */
  stillBlocked: Result[]
  /** The attacker's attempts under the strict policy. */
  attempts: Result[]
}

export function strictPolicy(policies: Policy[], resources: Resource[], page: string): Strict {
  const base = policies.find((p) => p.disposition === 'enforce') ?? policies[0]
  const keep: string[] = []
  const usesBase = resources.some((r) => r.kind === 'base')
  const usesEval = resources.some((r) => r.kind === 'eval')
  for (const d of base?.directives.values() ?? []) {
    if (SCRIPT.has(d.name) || d.name === 'object-src' || d.name === 'base-uri') continue
    keep.push(d.raw)
  }
  const parts = [
    `script-src 'nonce-${NONCE_PLACEHOLDER}' 'strict-dynamic'${usesEval ? " 'unsafe-eval'" : ''} https: 'unsafe-inline'`,
    "object-src 'none'",
    usesBase ? "base-uri 'self'" : "base-uri 'none'",
    ...keep,
  ]
  if (!keep.some((k) => k.startsWith('frame-ancestors'))) parts.push("frame-ancestors 'self'")
  const text = parts.join('; ')
  const policy = parsePolicy(text, { disposition: 'enforce', delivery: 'header', index: 0, line: 1 })
  // The server adds the nonce to every <script> it renders; scripts added at run time inherit trust.
  const adopted = resources.map((r) => (r.kind === 'script' && !r.dynamic ? { ...r, nonce: NONCE_PLACEHOLDER } : r))
  const results = evaluate([policy], adopted, page)
  const blocked = results.filter((r) => r.status === 'blocked')
  const scripty = (r: Result) => r.effective.startsWith('script-src') || r.effective === 'worker-src' || r.effective === 'object-src' || r.effective === 'base-uri'
  return { text, policy, results, mustChange: blocked.filter(scripty), stillBlocked: blocked.filter((r) => !scripty(r)), attempts: evaluate([policy], ATTEMPTS, page) }
}
