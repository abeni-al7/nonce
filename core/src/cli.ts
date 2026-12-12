#!/usr/bin/env node
// nonce check <policy-file|-> [--resources file] [--format text|markdown|json] [--fail-on bypass|breaks|weak|never]

import { readFileSync } from 'node:fs'
import { analyze, SEVERITY_ORDER, textReport, type Severity } from './index.ts'

const USAGE = 'usage: nonce check <policy-file|-> [--resources file] [--format text|markdown|json] [--fail-on bypass|breaks|weak|never]'

function main(argv: string[]): number {
  const [cmd, file, ...rest] = argv
  if (cmd !== 'check' || !file) {
    console.error(USAGE)
    return 2
  }
  const opts: Record<string, string> = {}
  for (let i = 0; i < rest.length; i += 2) {
    const k = rest[i]
    const v = rest[i + 1]
    if (!k?.startsWith('--') || v === undefined) {
      console.error(USAGE)
      return 2
    }
    opts[k.slice(2)] = v
  }
  const failOn = (opts['fail-on'] ?? 'bypass') as Severity | 'never'
  if (failOn !== 'never' && !['bypass', 'breaks', 'weak'].includes(failOn)) {
    console.error('--fail-on must be bypass, breaks, weak or never')
    return 2
  }
  const policy = readFileSync(file === '-' ? 0 : file, 'utf8')
  const resources = opts.resources ? readFileSync(opts.resources, 'utf8') : ''
  const r = analyze({ policy, resources })
  if (opts.format === 'json') {
    console.log(JSON.stringify({ verdict: r.verdict, findings: r.findings, resources: r.results.map((x) => ({ resource: x.resource.raw, status: x.status, checks: x.checks })), strict: r.strict?.text }, null, 2))
  } else process.stdout.write(textReport(r, opts.format === 'markdown'))
  if (r.verdict === 'empty') return 2
  if (failOn === 'never') return 0
  const limit = SEVERITY_ORDER.indexOf(failOn)
  return r.findings.some((f) => SEVERITY_ORDER.indexOf(f.severity) <= limit) ? 1 : 0
}

process.exitCode = main(process.argv.slice(2))
