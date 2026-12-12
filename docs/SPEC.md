# Nonce: specification

## Problem

A Content-Security-Policy is the main defence a web page has against injected script, and most deployed policies do not stop it. The reasons are well known: `'unsafe-inline'` in `script-src`, a host allow-list that includes a CDN or an API serving JSONP, a missing `object-src` or `base-uri`, `data:` or `https:` as a script source, a `default-src` that the author assumed covered `frame-ancestors`. They hide in a header that is one long line, and they interact: a nonce disables `'unsafe-inline'`, `'strict-dynamic'` disables the host list, two headers intersect. Teams find out from a penetration test, or from a policy that blocks their own analytics on launch day.

## Users

Frontend and full-stack engineers who own a site's headers, security engineers reviewing them, and whoever is rolling out a policy in report-only mode first.

## What it does

1. Read one or more policies, pasted as header lines (`Content-Security-Policy:` and `-Report-Only`), a bare policy, or `<meta http-equiv>` tags. Several enforced policies all apply: a load must pass every one.
2. Read the page's resources: a list of URLs with their kind (script, style, image, font, connect, frame, worker, form action, base, object), inline scripts and styles, event handlers, `eval`, `javascript:` URLs. Paste them, or start from an example.
3. For every resource, decide allowed or blocked as CSP Level 3 does: which directive applies (with the fallback chain, for example `script-src-elem` → `script-src` → `default-src`), which source expression matched or why none did, and whether report-only would have reported it.
4. Findings, worst first: ways to run injected script (unsafe-inline without a nonce or hash, `data:`/`https:`/`*` script sources, allow-listed hosts known to serve JSONP or old AngularJS, missing `object-src`, missing `base-uri`), weaker protections (no `frame-ancestors`, `unsafe-eval`, nonces that look static), and mistakes (unknown directives, quoted keywords without quotes, `default-src` assumed to cover navigation directives, report-only policies with nowhere to report).
5. A suggested strict policy (nonces and `'strict-dynamic'`, with fallbacks for old browsers, `object-src 'none'`, `base-uri 'none'`) and the same resources replayed on it, showing what the page must change (inline handlers, `javascript:` URLs) to adopt it.
6. Share a link (the policies and resource URLs with hosts kept and paths reduced) and Explain with the user's own Gemini key.
7. A CLI: `nonce check policy.txt --resources page.json --fail-on bypass`.

## Out of scope

Fetching a live site (the page evaluates what is pasted), Trusted Types enforcement detail, and browser-specific bugs beyond the CSP Level 3 algorithm.

## Acceptance

An engineer can paste a header and say, without opening DevTools: which resources it blocks and by which directive, how an attacker would get script past it, and what the strict replacement is and what it would break.
