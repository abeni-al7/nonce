// A shared case holds the policies and the resource list as typed, with paths and query strings
// of resource URLs cut to their first segment, so hosts and directives survive but page paths do not.

import type { Report } from './report.ts'

export interface SharedCase {
  v: 1
  title: string
  policy: string
  resources: string
}

export const SHARE_LIMIT = 60_000

/** Keeps scheme, host and the first path segment of every URL in the resource list. */
export function trimUrls(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/\b((?:https?|wss?):\/\/[^/\s#?]+)(\/[^/\s#?]*)?[^\s#]*/gi, (_, origin: string, first?: string) => `${origin}${first ?? ''}`))
    .join('\n')
}

export function toShared(r: Report, input: { policy: string; resources: string }, title: string): SharedCase | string {
  const doc: SharedCase = { v: 1, title: title.trim().slice(0, 120), policy: input.policy, resources: trimUrls(input.resources) }
  if (doc.policy.length + doc.resources.length > SHARE_LIMIT) return 'This case is too large to share'
  if (!r.policies.policies.length) return 'There is no policy to share'
  return doc
}

export function checkShared(x: unknown): SharedCase {
  if (!x || typeof x !== 'object') throw new Error('not an object')
  const c = x as Record<string, unknown>
  if (c.v !== 1 || typeof c.title !== 'string' || typeof c.policy !== 'string' || typeof c.resources !== 'string') throw new Error('missing fields')
  if (c.policy.length + c.resources.length > SHARE_LIMIT || c.title.length > 120) throw new Error('too large')
  return { v: 1, title: c.title, policy: c.policy, resources: c.resources }
}
