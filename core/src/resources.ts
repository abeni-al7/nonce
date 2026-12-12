// The page's resources, one per line:
//   page https://shop.example/            the page itself, for 'self'
//   script https://cdn.example/app.js     an external <script src>
//   script inline [nonce=abc] [hash=sha256-…]
//   script dynamic https://…              added by a trusted script (matters for 'strict-dynamic')
//   handler onclick                       an inline event handler attribute
//   eval                                  eval() or new Function()
//   javascript                            a javascript: URL
//   style https://… | style inline [nonce=…] | style attr
//   img|font|connect|media|object|frame|worker|manifest|form|base https://…
// Anything after # is a comment and becomes the resource's note.

export type Kind = 'script' | 'style' | 'img' | 'font' | 'connect' | 'media' | 'object' | 'frame' | 'worker' | 'manifest' | 'form' | 'base' | 'handler' | 'eval' | 'javascript' | 'style-attr'

export interface Resource {
  line: number
  kind: Kind
  url?: string
  inline?: boolean
  nonce?: string
  hash?: string
  /** Inserted by an already trusted script rather than by the parser. */
  dynamic?: boolean
  note?: string
  /** As written, for display. */
  raw: string
}

export interface ParsedResources {
  page: string
  resources: Resource[]
  problems: { line: number; message: string }[]
}

export const RESOURCE_LIMIT = 500
const KINDS = new Set<string>(['script', 'style', 'img', 'font', 'connect', 'media', 'object', 'frame', 'worker', 'manifest', 'form', 'base', 'handler', 'eval', 'javascript'])

export function parseResources(text: string): ParsedResources {
  let page = 'https://example.com/'
  const resources: Resource[] = []
  const problems: ParsedResources['problems'] = []
  text.split('\n').forEach((raw, i) => {
    const [body, ...comment] = raw.split(' #')
    const line = body!.replace(/^\s*#.*$/, '').trim()
    if (!line) return
    const tokens = line.split(/\s+/)
    const head = tokens[0]!.toLowerCase()
    const note = comment.join(' #').trim() || undefined
    if (head === 'page') {
      if (tokens[1] && /^https?:\/\//i.test(tokens[1])) page = tokens[1]
      else problems.push({ line: i + 1, message: 'page needs an http or https URL' })
      return
    }
    if (!KINDS.has(head)) {
      problems.push({ line: i + 1, message: `unknown kind “${tokens[0]}”` })
      return
    }
    if (resources.length >= RESOURCE_LIMIT) return
    const r: Resource = { line: i + 1, kind: head as Kind, raw: line, ...(note ? { note } : {}) }
    for (const t of tokens.slice(1)) {
      const lower = t.toLowerCase()
      if (lower === 'inline') r.inline = true
      else if (lower === 'dynamic') r.dynamic = true
      else if (lower === 'attr' && head === 'style') r.kind = 'style-attr'
      else if (lower.startsWith('nonce=')) r.nonce = t.slice(6)
      else if (lower.startsWith('hash=')) r.hash = t.slice(5)
      else if (/^on[a-z]+$/.test(lower) && head === 'handler') r.note ??= t
      else if (/^[a-z][a-z0-9+.-]*:/i.test(t)) r.url = t
      else if (t.startsWith('/')) r.url = new URL(t, page).href
      else problems.push({ line: i + 1, message: `did not understand “${t}”` })
    }
    const needsUrl = !['handler', 'eval', 'javascript', 'style-attr'].includes(r.kind) && !r.inline
    if (needsUrl && !r.url) {
      problems.push({ line: i + 1, message: `${head} needs a URL, or inline` })
      return
    }
    if (r.inline && !['script', 'style'].includes(r.kind)) {
      problems.push({ line: i + 1, message: `only scripts and styles can be inline` })
      return
    }
    resources.push(r)
  })
  if (resources.length >= RESOURCE_LIMIT) problems.push({ line: 1, message: `Only the first ${RESOURCE_LIMIT} resources are checked` })
  return { page, resources, problems }
}
