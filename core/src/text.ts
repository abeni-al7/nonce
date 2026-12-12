// The report as plain text or markdown, for the CLI and CI comments.

import { VERDICT_TEXT, type Report } from './report.ts'

const strip = (s: string) => s.replace(/`/g, '')

export function textReport(r: Report, markdown = false): string {
  const out: string[] = []
  const v = VERDICT_TEXT[r.verdict]
  out.push(markdown ? `## ${v.title}` : v.title.toUpperCase(), v.line, '')
  const n = (s: string) => r.results.filter((x) => x.status === s).length
  out.push(`${r.policies.policies.length} policies; ${r.results.length} resources: ${n('allowed')} allowed, ${n('blocked')} blocked, ${n('reported')} reported.`)
  if (r.findings.length) {
    out.push('', markdown ? '### Findings' : 'Findings')
    r.findings.forEach((f, i) => {
      out.push(`${i + 1}. [${f.severity}] ${strip(f.title)}`, `   ${strip(f.detail)}`, `   Fix: ${strip(f.fix)}`)
    })
  }
  const blocked = r.results.filter((x) => x.status !== 'allowed')
  if (blocked.length) {
    out.push('', markdown ? '### Blocked or reported' : 'Blocked or reported')
    for (const b of blocked) {
      const c = b.checks.find((x) => x.outcome === 'blocked')!
      out.push(`${markdown ? '- ' : '  '}${b.status}: ${b.resource.raw} (${c.directive ?? b.effective}: ${strip(c.reason)})`)
    }
  }
  if (r.strict) {
    out.push('', markdown ? '### Strict policy' : 'Strict policy', markdown ? '```' : '', `Content-Security-Policy: ${r.strict.text}`, markdown ? '```' : '')
    if (r.strict.mustChange.length) out.push(`To adopt it, change: ${r.strict.mustChange.map((x) => x.resource.raw).join('; ')}`)
  }
  for (const p of [...r.policies.problems, ...r.resources.problems].slice(0, 6)) out.push(`Line ${p.line}: ${p.message}`)
  return out.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').trimEnd() + '\n'
}
