# Nonce: architecture

Nonce has three parts. The core does all the work and runs wherever JavaScript does; the web page and the CLI are two ways to drive it; a small Go server stores shared links.

## core (TypeScript, no runtime dependencies)

- `policy.ts` reads policies the way a browser receives them: `Content-Security-Policy` and `-Report-Only` header lines, several policies in one header separated by commas, a `<meta http-equiv>` tag, or a bare policy. A repeated directive keeps its first copy. `frame-ancestors`, `report-uri` and `sandbox` are recorded as ignored in a meta tag, and `sandbox` in a report-only policy.
- `match.ts` is CSP Level 3 source matching (section 6.7.2): schemes with the secure upgrades (`http:` matches https, never the reverse), hosts with a leading wildcard, ports, paths that end in `/` or match exactly, `'self'`, and `*`, which leaves out `data:`, `blob:` and `filesystem:`.
- `resources.ts` reads the page's loads, one per line (ADR 0002).
- `evaluate.ts` decides each load: the directive for its kind, then its fallback list (`script-src-elem`, `script-src`, `default-src`, and so on), then the sources in it. Nonces and hashes, `'unsafe-inline'` being ignored once either is present, `'strict-dynamic'` replacing the host list, `'unsafe-hashes'` for handlers, and `'unsafe-eval'` are handled where the spec puts them. A load must pass every enforced policy; a report-only policy only reports (ADR 0001).
- `findings.ts` judges the policy against an attacker by running the attacker's loads through the same evaluator (ADR 0003), then adds what is weak or mistaken in the text: unknown and deprecated directives, unquoted keywords, `'none'` mixed with sources, a short nonce, a report-only policy that reports nowhere.
- `strict.ts` builds the strict nonce policy from the page's own directives and replays the page under it (ADR 0004).
- `report.ts` runs it all. `share.ts`, `text.ts` and `cli.ts` are the link format and the CI face: `nonce check policy.txt --resources page.txt --fail-on bypass`.

## web (React and Vite, static)

The page calls the core on every edit, a beat behind the typing. Nothing is fetched. Share posts the case to the server; Explain sends the policies, the findings and the hosts of blocked loads to Gemini with the user's own key, from the browser, with every URL cut to its origin.

## server (Go, Neon Postgres)

The same server as the other projects in this repository: an origin allow-list, JSON only, a 256 KB body limit, per-address rate limits, random ids, a delete key stored as a hash, and rows that expire after 30 days. What is specific to Nonce is the case check in `internal/api/case.go`, which refuses a load URL that still has more than its host and first path segment (ADR 0005). The API's database role cannot change the schema.

## What is deliberately missing

Nonce does not fetch the site. A crawler would see the real loads, but it would need the page to be public and would send the user's URLs to a server; typing the loads, or pasting them from the console, keeps everything in the tab. Trusted Types, `sandbox` flags and the navigation directives other than `form-action` are parsed but not evaluated.
