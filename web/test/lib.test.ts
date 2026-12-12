import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze, parsePolicies } from '@nonce/core'
import { buildPrompt, citations } from '../src/lib/explain.ts'
import { chainOf, chainText, credentialOf, markOf } from '../src/lib/view.ts'

const report = (id: string) => {
  const e = EXAMPLES.find((x) => x.id === id)!
  return analyze({ policy: e.policy, resources: e.resources })
}

describe('the door list', () => {
  it('walks the fallback chain to the line that is set', () => {
    const p = parsePolicies("default-src 'self'; child-src https://v.example").policies[0]!
    expect(chainText(p, 'worker-src')).toBe('worker-src → child-src')
    expect(chainOf(p, 'img-src').decidedBy).toBe('default-src')
    expect(chainOf(p, 'form-action').decidedBy).toBeNull()
  })

  it('gives a gatecrasher who gets in its own mark', () => {
    expect(markOf('allowed')).toBe('in')
    expect(markOf('allowed', true)).toBe('crashed')
    expect(markOf('reported')).toBe('noted')
  })

  it('shows the nonce as a wristband on the strict example', () => {
    const r = report('strict')
    const script = r.results.find((x) => x.resource.kind === 'script' && x.resource.inline)!
    expect(credentialOf(script.checks[0])).toBe('nonce')
    const added = r.results.find((x) => x.resource.dynamic)!
    expect(credentialOf(added.checks[0])).toBe('plus-one')
  })
})

describe('explain', () => {
  it('sends hosts but never page paths', () => {
    const r = report('shop')
    const prompt = buildPrompt(r)
    expect(prompt).toContain('www.youtube.com')
    expect(prompt).not.toContain('/embed/abc')
    expect(prompt).not.toContain('/g/collect')
  })

  it('splits citations into real and invented findings', () => {
    expect(citations('see [F1] and F9', 3)).toEqual({ known: [1], unknown: [9] })
  })
})
