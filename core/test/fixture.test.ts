// Writes the shared shop example for the Go server's tests, so the two validators read the same document.
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'
import { EXAMPLES, analyze, toShared, type SharedCase } from '../src/index.ts'

it('writes the server fixture', () => {
  const e = EXAMPLES.find((x) => x.id === 'shop')!
  const doc = toShared(analyze(e), e, 'Shop') as SharedCase
  expect(typeof doc).toBe('object')
  const dir = fileURLToPath(new URL('../../server/internal/api/testdata/', import.meta.url))
  mkdirSync(dir, { recursive: true })
  writeFileSync(dir + 'case.json', JSON.stringify(doc, null, 2) + '\n')
})
