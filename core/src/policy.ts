// Reads Content-Security-Policy headers, bare policies and <meta http-equiv> tags into policies.

export const INPUT_LIMIT = 200_000

export type Disposition = 'enforce' | 'report'
export type Delivery = 'header' | 'meta'

export interface Directive {
  name: string
  /** Source expressions as written, in order. */
  sources: string[]
  /** The text of the directive, for quoting back. */
  raw: string
}

export interface Policy {
  index: number
  disposition: Disposition
  delivery: Delivery
  directives: Map<string, Directive>
  /** Directives the browser ignores, with why. */
  ignored: { name: string; why: string }[]
  /** Line of the input it came from. */
  line: number
  raw: string
}

export interface Problem {
  line: number
  message: string
}

export interface ParsedPolicies {
  policies: Policy[]
  problems: Problem[]
}

export const KNOWN = new Set([
  'default-src', 'script-src', 'script-src-elem', 'script-src-attr', 'style-src', 'style-src-elem', 'style-src-attr',
  'img-src', 'font-src', 'connect-src', 'media-src', 'object-src', 'frame-src', 'child-src', 'worker-src', 'manifest-src',
  'base-uri', 'form-action', 'frame-ancestors', 'sandbox', 'report-uri', 'report-to', 'upgrade-insecure-requests',
  'require-trusted-types-for', 'trusted-types', 'webrtc', 'fenced-frame-src',
])

export const DEPRECATED: Record<string, string> = {
  'block-all-mixed-content': 'deprecated; browsers block mixed scripts anyway and upgrade-insecure-requests covers the rest',
  'plugin-types': 'removed from CSP Level 3',
  'prefetch-src': 'removed; browsers no longer enforce it',
  'navigate-to': 'never shipped in browsers',
  referrer: 'removed; use the Referrer-Policy header',
  'reflected-xss': 'removed; it never worked as intended',
  'disown-opener': 'never shipped in browsers',
}

/** Directives a meta tag cannot carry (CSP3 §3.3). */
const NOT_IN_META = new Set(['frame-ancestors', 'report-uri', 'sandbox'])

export function parsePolicy(text: string, opts: { disposition: Disposition; delivery: Delivery; index: number; line: number }): Policy {
  const directives = new Map<string, Directive>()
  const ignored: Policy['ignored'] = []
  for (const part of text.split(';')) {
    const tokens = part.trim().split(/[\t\n\f\r ]+/).filter(Boolean)
    if (!tokens.length) continue
    const name = tokens[0]!.toLowerCase()
    if (!/^[a-z0-9-]+$/.test(name)) {
      ignored.push({ name: tokens[0]!, why: 'not a directive name' })
      continue
    }
    if (directives.has(name)) {
      ignored.push({ name, why: 'appears twice; browsers keep the first and ignore this one' })
      continue
    }
    if (opts.delivery === 'meta' && NOT_IN_META.has(name)) {
      ignored.push({ name, why: 'has no effect in a <meta> tag; send it as a header' })
      continue
    }
    if (opts.disposition === 'report' && name === 'sandbox') {
      ignored.push({ name, why: 'has no effect in a report-only policy' })
      continue
    }
    directives.set(name, { name, sources: tokens.slice(1), raw: part.trim() })
  }
  return { index: opts.index, disposition: opts.disposition, delivery: opts.delivery, directives, ignored, line: opts.line, raw: text.trim() }
}

const HEADER = /^\s*(content-security-policy(?:-report-only)?)\s*:\s*(.*)$/i
const META = /<meta\b[^>]*http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/i
const CONTENT = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i

/** Reads every policy in the input: header lines, meta tags, or one bare policy. */
export function parsePolicies(text: string): ParsedPolicies {
  const problems: Problem[] = []
  const policies: Policy[] = []
  if (text.length > INPUT_LIMIT) return { policies, problems: [{ line: 1, message: `The policy input is over ${INPUT_LIMIT / 1000} kB` }] }
  const lines = text.split('\n')
  const bare: { text: string; line: number }[] = []
  lines.forEach((raw, i) => {
    const line = raw.replace(/\r$/, '')
    if (!line.trim() || /^\s*#/.test(line)) return
    const h = HEADER.exec(line)
    if (h) {
      const report = h[1]!.toLowerCase().endsWith('report-only')
      // A header can carry several policies separated by commas.
      for (const p of h[2]!.split(',')) if (p.trim()) policies.push(parsePolicy(p, { disposition: report ? 'report' : 'enforce', delivery: 'header', index: policies.length, line: i + 1 }))
      return
    }
    const m = META.exec(line)
    if (m) {
      const c = CONTENT.exec(m[0])
      if (!c) problems.push({ line: i + 1, message: 'a CSP meta tag has no content attribute' })
      else policies.push(parsePolicy(c[1] ?? c[2] ?? '', { disposition: 'enforce', delivery: 'meta', index: policies.length, line: i + 1 }))
      if (/report-only/i.test(m[0])) problems.push({ line: i + 1, message: 'report-only cannot be delivered in a <meta> tag; browsers ignore it' })
      return
    }
    if (/^\s*[a-z-]+:/i.test(line) && !/^\s*[a-z-]+-src\b/i.test(line)) {
      problems.push({ line: i + 1, message: `not a CSP header: “${line.trim().slice(0, 40)}”` })
      return
    }
    bare.push({ text: line, line: i + 1 })
  })
  if (bare.length) policies.push(parsePolicy(bare.map((b) => b.text).join(' '), { disposition: 'enforce', delivery: 'header', index: policies.length, line: bare[0]!.line }))
  if (!policies.length && text.trim()) problems.push({ line: 1, message: 'No policy found. Paste a Content-Security-Policy header' })
  return { policies, problems }
}
