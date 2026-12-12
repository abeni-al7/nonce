// The Explain prompt: the policies' directives, the findings numbered so the answer can cite them,
// what is turned away (kind and host only) and which attacks get in. Page paths stay in the tab.

import { VERDICT_TEXT, type Report } from '@nonce/core'

const host = (url?: string) => {
  try {
    return url ? new URL(url).host || url.split(':')[0] : ''
  } catch {
    return ''
  }
}

export function buildPrompt(r: Report): string {
  const lines = ['You are helping a web engineer understand their Content-Security-Policy.', 'Policies, in the order the browser received them:']
  for (const p of r.policies.policies) {
    lines.push(`- Policy ${p.index + 1} (${p.delivery === 'meta' ? 'meta tag' : 'header'}, ${p.disposition === 'enforce' ? 'enforced' : 'report-only'}): ${[...p.directives.values()].map((d) => d.raw).join('; ')}`)
  }
  const blocked = r.results.filter((x) => x.status !== 'allowed')
  if (blocked.length) {
    lines.push('', 'Page loads that are blocked or reported (kind and host only):')
    for (const b of blocked.slice(0, 12)) lines.push(`- ${b.status}: ${b.resource.kind}${b.resource.inline ? ' inline' : ''} ${host(b.resource.url)} (decided by ${b.checks.find((c) => c.outcome === 'blocked')?.directive ?? b.effective})`)
  }
  const got = r.attempts.filter((a) => a.status === 'allowed')
  lines.push('', `Attacks that get past the enforced policies: ${got.length ? got.map((a) => a.resource.raw).join('; ') : 'none'}.`)
  lines.push('', `Verdict: ${VERDICT_TEXT[r.verdict].title}.`, 'Findings:')
  r.findings.forEach((f, i) => lines.push(`F${i + 1} (${f.severity}): ${f.title}. ${f.detail} Fix: ${f.fix}`.replaceAll('`', '')))
  if (r.strict) lines.push('', `Suggested strict policy: ${r.strict.text}`)
  lines.push(
    '',
    'In plain English, under 180 words:',
    '1. Whether injected script can run today and which part of the policy allows it, citing findings as [F1], [F2].',
    '2. What adopting the strict policy would take for this page, in order.',
    'Cite only findings that exist. Do not invent hosts or numbers. No headings, no bold.',
  )
  // Finding text quotes load lines; keep only the origin of any URL in it.
  return lines.join('\n').replace(/\b((?:https?|wss?):\/\/[^/\s'"`,;)]+)[^\s'"`,;)]*/gi, '$1')
}

/** Findings the answer cites, split into ones that exist and ones that do not. */
export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bF(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}
