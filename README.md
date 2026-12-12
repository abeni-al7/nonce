# Nonce

See what your Content-Security-Policy lets in.

Paste the `Content-Security-Policy` headers a page gets (or its `<meta>` tag) and list what the page loads. Nonce decides each load the way a browser following CSP Level 3 does: which directive covers it, which fallback that directive came from, which source matched, and whether every enforced policy agrees. Then it tries what an attacker who can add HTML to the page would try (an injected script, a script from their own server, an event handler, a `<base>` tag, a script they published on a CDN your policy trusts) and shows which ones get in.

It suggests a strict nonce policy built from your own directives and replays the same page under it, so you see the change list before you ship it.

The page is drawn as the door list at a venue: every load is a row, ticked in or struck off in marker, with the line of the policy that decided it. Nonces show as tonight's wristband.

**Live:** https://nonce-csp.vercel.app (open an example, or paste your own; nothing leaves the tab)

![Nonce on a shop with a host allow-list](docs/media/nonce-demo.gif)

## Examples

| Site | What Nonce finds |
| --- | --- |
| A shop with a host allow-list and `'unsafe-inline'` | Injected script runs; `cdn.jsdelivr.net` and `www.googletagmanager.com` let an attacker load their own code; no `base-uri`; the analytics beacon and the product video are blocked. 6 of 9 attacks get in. The strict policy stops all of them and only the inline click handlers need to change. |
| A strict nonce policy | No attack gets in; one leftover `onsubmit` handler is blocked, because nonces never cover attributes. |
| A report-only rollout | The live policy (`default-src *` with `'unsafe-inline'`) lets every attack in; the stricter report-only policy has `self` without quotes, a misspelled `conect-src`, and no reporting endpoint, so four loads that will break are reported nowhere. |
| A policy in a meta tag | An old AngularJS on `ajax.googleapis.com` is allowed; `frame-ancestors` and `report-uri` do nothing in a meta tag. |

## Use it

In the browser: paste the headers, list the loads (`script /app.js`, `script inline nonce=…`, `handler onclick`, one per line; the panel has a key), and read the verdict. Open a row to see the policy's lines walked to the one that decided. Switch the door list to Strict policy to see the same page under it, and copy the header. Explain asks Gemini with your own key and sends the policies, findings and hosts, never page paths.

In CI:

```sh
node core/src/cli.ts check headers.txt --resources page.txt                 # exit 1 when injected script can run
node core/src/cli.ts check headers.txt --resources page.txt --fail-on breaks --format markdown
curl -sI https://example.com | grep -i content-security-policy | node core/src/cli.ts check -
```

## Run it locally

```sh
npm install
npm test                             # core and web tests
cd server && go test ./...           # share server
cd server && go run ./cmd/nonce-api  # in-memory store on :8820
cd web && npm run dev                # http://localhost:5210, links work against the local server
```

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- Decisions: [decide like the browser](docs/adr/0001-decide-like-the-browser.md), [loads typed by the user](docs/adr/0002-loads-typed-by-the-user.md), [attacks through the same evaluator](docs/adr/0003-attacks-through-the-same-evaluator.md), [the strict policy replayed](docs/adr/0004-strict-policy-replayed.md), [shared links cut URLs](docs/adr/0005-shared-links-cut-urls.md)
- [Deploying](docs/DEPLOY.md)
- [Spec](docs/SPEC.md)
