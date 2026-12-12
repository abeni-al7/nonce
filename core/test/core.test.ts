import { describe, expect, it } from 'vitest'
import { analyze, EXAMPLES, evaluate, parsePolicies, parseResources, parseUrl, trimUrls, urlMatches, checkShared, toShared, type SharedCase } from '../src/index.ts'

const page = parseUrl('https://shop.example/')!
const m = (expr: string, url: string, p = page) => urlMatches(expr, parseUrl(url)!, p)
const run = (policy: string, resources: string) => {
  const p = parsePolicies(policy).policies
  const r = parseResources(resources)
  return evaluate(p, r.resources, r.page)
}

describe('source matching (CSP3 §6.7.2)', () => {
  it('matches hosts, wildcards, ports and paths', () => {
    expect(m('cdn.example', 'https://cdn.example/a.js')).toBe(true)
    expect(m('*.example', 'https://cdn.example/a.js')).toBe(true)
    expect(m('*.example', 'https://example/a.js')).toBe(false)
    expect(m('https://cdn.example/js/', 'https://cdn.example/js/a.js')).toBe(true)
    expect(m('https://cdn.example/js/a.js', 'https://cdn.example/js/b.js')).toBe(false)
    expect(m('cdn.example:8443', 'https://cdn.example/a.js')).toBe(false)
    expect(m('cdn.example:*', 'https://cdn.example:8443/a.js')).toBe(true)
  })

  it('allows the secure upgrades, never the reverse', () => {
    expect(m('http:', 'https://x.example/')).toBe(true)
    expect(m('https:', 'http://x.example/')).toBe(false)
    expect(m("'self'", 'wss://shop.example/live')).toBe(true)
    expect(m("'self'", 'http://shop.example/')).toBe(false)
  })

  it("keeps data: and blob: out of '*'", () => {
    expect(m('*', 'data:text/javascript,1')).toBe(false)
    expect(m('*', 'https://anything.example/')).toBe(true)
  })
})

describe('evaluation', () => {
  it('walks the fallback chain', () => {
    const [frame, img] = run("default-src 'self'; child-src https://video.example", 'page https://shop.example/\nframe https://video.example/e\nimg https://video.example/i.png')
    expect(frame!.status).toBe('allowed')
    expect(frame!.checks[0]!.directive).toBe('child-src')
    expect(img!.status).toBe('blocked')
    expect(img!.checks[0]!.directive).toBe('default-src')
  })

  it("ignores 'unsafe-inline' once a nonce is present, and nonces never cover handlers", () => {
    const [inline, nonced, handler] = run("script-src 'nonce-abcdefghijklmnop' 'unsafe-inline'", 'script inline\nscript inline nonce=abcdefghijklmnop\nhandler onclick')
    expect(inline!.status).toBe('blocked')
    expect(nonced!.status).toBe('allowed')
    expect(handler!.status).toBe('blocked')
  })

  it("lets 'strict-dynamic' replace the host list", () => {
    const [listed, dynamic] = run("script-src 'nonce-abcdefghijklmnop' 'strict-dynamic' https://cdn.example", 'script https://cdn.example/a.js\nscript dynamic https://other.example/b.js')
    expect(listed!.status).toBe('blocked')
    expect(dynamic!.status).toBe('allowed')
  })

  it('needs every enforced policy to allow, and reports for report-only ones', () => {
    const r = run("Content-Security-Policy: script-src *\nContent-Security-Policy: script-src https://a.example\nContent-Security-Policy-Report-Only: script-src 'none'", 'script https://a.example/x.js\nscript https://b.example/y.js')
    expect(r.map((x) => x.status)).toEqual(['reported', 'blocked'])
  })

  it('ignores frame-ancestors in a meta tag and duplicate directives', () => {
    const p = parsePolicies(`<meta http-equiv="Content-Security-Policy" content="script-src 'self'; script-src *; frame-ancestors 'none'">`).policies[0]!
    expect(p.directives.get('script-src')!.sources).toEqual(["'self'"])
    expect(p.ignored.map((i) => i.name)).toEqual(['script-src', 'frame-ancestors'])
  })
})

describe('findings', () => {
  const report = (id: string) => {
    const e = EXAMPLES.find((x) => x.id === id)!
    return analyze({ policy: e.policy, resources: e.resources })
  }

  it('finds the inline and allow-list bypasses in the shop policy', () => {
    const ids = report('shop').findings.map((f) => f.id)
    expect(ids.slice(0, 3)).toEqual(['unsafe-inline', 'risky:cdn.jsdelivr.net', 'risky:www.googletagmanager.com'])
  })

  it('passes the strict example except for the leftover handler', () => {
    const r = report('strict')
    expect(r.findings.filter((f) => f.severity === 'bypass')).toEqual([])
    expect(r.verdict).toBe('breaks')
  })

  it('suggests a strict policy that has no bypass itself', () => {
    for (const e of EXAMPLES) {
      const r = report(e.id)
      const again = analyze({ policy: `Content-Security-Policy: ${r.strict!.text}`, resources: e.resources })
      expect(again.findings.filter((f) => f.severity === 'bypass')).toEqual([])
    }
  })

  it('catches unquoted keywords, typos and silent report-only policies', () => {
    const ids = report('rollout').findings.map((f) => f.id)
    expect(ids).toContain('unquoted:2:script-src')
    expect(ids).toContain('unknown:2:conect-src')
    expect(ids).toContain('no-report:2')
  })
})

describe('share', () => {
  it('cuts URL paths to their first segment', () => {
    expect(trimUrls('img https://cdn.example/users/42/avatar.png?sig=abc # me')).toBe('img https://cdn.example/users # me')
  })

  it('round-trips through the shape check', () => {
    const e = EXAMPLES[0]!
    const doc = toShared(analyze({ policy: e.policy, resources: e.resources }), { policy: e.policy, resources: e.resources }, 'shop') as SharedCase
    expect(checkShared(JSON.parse(JSON.stringify(doc)))).toEqual(doc)
    expect(doc.resources).not.toContain('123.jpg')
  })
})
