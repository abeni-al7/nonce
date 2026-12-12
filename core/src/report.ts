// One analysis: the policies, every resource's outcome, the findings, and the strict policy replayed.

import { evaluate, type Result } from './evaluate.ts'
import { attempts, findings, riskyAttempts, SEVERITY_ORDER, type Finding } from './findings.ts'
import { parsePolicies, type ParsedPolicies } from './policy.ts'
import { parseResources, type ParsedResources } from './resources.ts'
import { strictPolicy, type Strict } from './strict.ts'

export type Verdict = 'empty' | 'bypass' | 'breaks' | 'weak' | 'fine'

export interface Report {
  policies: ParsedPolicies
  resources: ParsedResources
  results: Result[]
  /** What an attacker tries, decided by the enforced policies; allow-listed risky hosts that get in are added. */
  attempts: Result[]
  findings: Finding[]
  strict?: Strict
  verdict: Verdict
}

export function analyze(input: { policy: string; resources: string }): Report {
  const policies = parsePolicies(input.policy)
  const resources = parseResources(input.resources)
  const results = evaluate(policies.policies, resources.resources, resources.page)
  const found = findings(policies.policies, results, resources.page)
  const strict = policies.policies.length ? strictPolicy(policies.policies, resources.resources, resources.page) : undefined
  const tried = policies.policies.length ? [...attempts(policies.policies, resources.page), ...riskyAttempts(policies.policies, resources.page)] : []
  // The strict policy faces the same attempts, including the trusted-host ones, so the two tallies compare.
  if (strict) strict.attempts = evaluate([strict.policy], tried.map((t) => t.resource), resources.page)
  return { policies, resources, results, attempts: tried, findings: found, strict, verdict: verdictOf(policies, found) }
}

function verdictOf(p: ParsedPolicies, found: Finding[]): Verdict {
  if (!p.policies.length) return 'empty'
  const worst = found.map((f) => f.severity).sort((a, b) => SEVERITY_ORDER.indexOf(a) - SEVERITY_ORDER.indexOf(b))[0]
  if (worst === 'bypass' || worst === 'breaks' || worst === 'weak') return worst
  return 'fine'
}

export const VERDICT_TEXT: Record<Verdict, { title: string; line: string }> = {
  empty: { title: 'No policy to check', line: 'Paste a Content-Security-Policy header, a meta tag, or a bare policy.' },
  bypass: { title: 'Injected script can run', line: 'An attacker who can add HTML to the page can get script past this policy.' },
  breaks: { title: 'The policy blocks the page’s own resources', line: 'Nothing obvious lets injected script through, but some of what the page loads is blocked.' },
  weak: { title: 'Script is contained, with gaps', line: 'Injected script is blocked; framing, plugins or eval are still open.' },
  fine: { title: 'The policy holds', line: 'Injected script is blocked and the page’s own resources load.' },
}
