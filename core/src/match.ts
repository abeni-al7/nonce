// CSP Level 3 source-expression matching (§6.7.2): does a URL match a source expression, given the page's URL.

export const KEYWORDS = new Set(["'self'", "'none'", "'unsafe-inline'", "'unsafe-eval'", "'strict-dynamic'", "'unsafe-hashes'", "'report-sample'", "'wasm-unsafe-eval'", "'inline-speculation-rules'", "'unsafe-allow-redirects'"])
export const NONCE = /^'nonce-[A-Za-z0-9+/_=-]+'$/
export const HASH = /^'(sha256|sha384|sha512)-[A-Za-z0-9+/_=-]+'$/i
/** Keywords written without their quotes, which browsers read as host names. */
export const UNQUOTED = /^(self|none|unsafe-inline|unsafe-eval|strict-dynamic|unsafe-hashes|report-sample|wasm-unsafe-eval|nonce-.+|sha(?:256|384|512)-.+)$/i

const SCHEME_SOURCE = /^([a-z][a-z0-9+.-]*):$/i
const HOST_SOURCE = /^(?:([a-z][a-z0-9+.-]*):\/\/)?(\*|\*\.[a-z0-9-]+(?:\.[a-z0-9-]+)*|[a-z0-9-]+(?:\.[a-z0-9-]+)*)(?::(\*|\d+))?(\/[^?#]*)?$/i

export interface Url {
  scheme: string
  host: string
  port: string
  path: string
}

const DEFAULT_PORT: Record<string, string> = { http: '80', https: '443', ws: '80', wss: '443', ftp: '21' }

export function parseUrl(s: string): Url | null {
  try {
    const u = new URL(s)
    const scheme = u.protocol.slice(0, -1).toLowerCase()
    return { scheme, host: u.hostname.toLowerCase(), port: u.port || DEFAULT_PORT[scheme] || '', path: decodeURIComponent(u.pathname) }
  } catch {
    return null
  }
}

/** §6.7.2.7: scheme-part match, with the secure upgrades CSP allows. */
function schemeMatches(expr: string, url: string): boolean {
  if (expr === url) return true
  if (expr === 'http' && url === 'https') return true
  if (expr === 'ws' && (url === 'wss' || url === 'http' || url === 'https')) return true
  if (expr === 'wss' && url === 'https') return true
  return false
}

function hostMatches(expr: string, host: string): boolean {
  if (expr === '*') return true
  if (expr.startsWith('*.')) return host.endsWith(expr.slice(1)) && host.length > expr.length - 1
  return expr.toLowerCase() === host
}

function portMatches(expr: string | undefined, url: Url, exprScheme: string): boolean {
  if (expr === '*') return true
  if (expr === undefined) return url.port === (DEFAULT_PORT[exprScheme] ?? DEFAULT_PORT[url.scheme])
  if (expr === url.port) return true
  // An explicit default port also matches the upgraded scheme's default (80 for http matches https on 443).
  return expr === '80' && url.scheme === 'https' && url.port === '443'
}

function pathMatches(expr: string | undefined, path: string): boolean {
  if (!expr || expr === '/') return true
  if (expr.endsWith('/')) return path.startsWith(expr)
  return path === expr
}

export type ExprKind = 'keyword' | 'nonce' | 'hash' | 'scheme' | 'host' | 'star' | 'unknown'

export function kindOf(expr: string): ExprKind {
  const e = expr.toLowerCase()
  if (KEYWORDS.has(e)) return 'keyword'
  if (NONCE.test(expr)) return 'nonce'
  if (HASH.test(expr)) return 'hash'
  if (e === '*') return 'star'
  if (SCHEME_SOURCE.test(e)) return 'scheme'
  if (HOST_SOURCE.test(e)) return 'host'
  return 'unknown'
}

/** Does the URL match this one source expression? (§6.7.2.6) */
export function urlMatches(expr: string, url: Url, page: Url): boolean {
  const e = expr.toLowerCase()
  if (e === '*') {
    // '*' matches network schemes, and the page's own scheme.
    return ['http', 'https', 'ws', 'wss', 'ftp'].includes(url.scheme) || url.scheme === page.scheme
  }
  const s = SCHEME_SOURCE.exec(e)
  if (s) return schemeMatches(s[1]!, url.scheme)
  if (e === "'self'") {
    if (url.host !== page.host) return false
    if (url.scheme === page.scheme && url.port === page.port) return true
    // An upgrade from the page's insecure scheme to its secure one still counts as self.
    return (page.scheme === 'http' && (url.scheme === 'https' || url.scheme === 'wss') && (url.port === '443' || url.port === page.port)) || (page.scheme === 'https' && url.scheme === 'wss' && url.port === page.port)
  }
  const h = HOST_SOURCE.exec(expr)
  if (!h || kindOf(expr) !== 'host') return false
  const [, scheme, host, port, path] = h
  if (scheme) {
    if (!schemeMatches(scheme.toLowerCase(), url.scheme)) return false
  } else if (!schemeMatches(page.scheme, url.scheme)) return false
  if (!hostMatches(host!, url.host)) return false
  if (!portMatches(port, url, (scheme ?? page.scheme).toLowerCase())) return false
  return pathMatches(path, url.path)
}
