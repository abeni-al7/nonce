// How a decision reads on the door list: its mark, the fallback chain it walked, the credential it showed.

import { FALLBACK, directiveFor, type Check, type Policy, type Result, type Status } from '@nonce/core'

export type Mark = 'in' | 'away' | 'noted' | 'crashed'

/** One mark per state. A gatecrasher who gets in is a bypass, so it takes its own mark. */
export function markOf(status: Status, attacker = false): Mark {
  if (attacker) return status === 'allowed' ? 'crashed' : status === 'reported' ? 'noted' : 'away'
  return status === 'allowed' ? 'in' : status === 'blocked' ? 'away' : 'noted'
}

export const MARK_WORD: Record<Mark, string> = {
  in: 'In',
  away: 'Turned away',
  noted: 'In, written down',
  crashed: 'Got in',
}

export interface Step {
  name: string
  set: boolean
  sources: string[]
}

/** The lines of one policy the door reads for this kind of load, in order, up to the one that is set. */
export function chainOf(p: Policy, effective: string): { steps: Step[]; decidedBy: string | null } {
  const names = FALLBACK[effective] ?? [effective]
  const steps: Step[] = []
  for (const name of names) {
    const d = p.directives.get(name)
    steps.push({ name, set: !!d, sources: d?.sources ?? [] })
    if (d) return { steps, decidedBy: name }
  }
  return { steps, decidedBy: null }
}

export type Credential = 'nonce' | 'hash' | 'plus-one'

export function credentialOf(c: Check | undefined): Credential | null {
  const m = c?.matched?.toLowerCase()
  if (!m) return null
  if (m.startsWith("'nonce-")) return 'nonce'
  if (/^'sha(256|384|512)-/.test(m)) return 'hash'
  if (m === "'strict-dynamic'") return 'plus-one'
  return null
}

/** The check that decided the row: the first enforced refusal, else the first report-only one, else the first. */
export function decidingCheck(r: Result): Check | undefined {
  return r.checks.find((c) => c.disposition === 'enforce' && c.outcome === 'blocked') ?? r.checks.find((c) => c.outcome === 'blocked') ?? r.checks[0]
}

/** The chain as written on the row, from the effective directive to the one that decided. */
export function chainText(p: Policy | undefined, effective: string): string {
  if (!p) return effective
  const { steps, decidedBy } = chainOf(p, effective)
  if (!decidedBy) return `${effective}, not set`
  return steps.map((s) => s.name).join(' → ')
}

export const policyName = (p: Policy) =>
  `Policy ${p.index + 1}, ${p.delivery === 'meta' ? 'meta tag' : p.disposition === 'report' ? 'report-only header' : 'header'}`

export { directiveFor }
