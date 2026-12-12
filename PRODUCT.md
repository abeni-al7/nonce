# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (Content-Security-Policy parser for headers, report-only headers and meta tags; CSP Level 3 source matching and directive fallback; evaluation of a page's resources across several policies; bypass probes run through the same evaluator; a strict nonce policy suggested and replayed) that runs in the browser, in a Node CLI and in tests. React + Vite frontend, static. A small Go API stores shared cases for 30 days in Neon Postgres. Gemini is called from the browser with the user's own key.

## Users

Frontend and full-stack engineers who own a site's headers, and application security reviewers who sign them off. Often arriving after a console full of "Refused to load the script because it violates the following Content Security Policy directive", or after a pen-test report that says "CSP bypassable". They know a CSP exists; few can say which directive decides a given load, or why 'unsafe-inline' stopped working once a nonce was added. (inferred)

## Product Purpose

Nonce reads one or more Content-Security-Policy headers and a list of what the page loads, and decides each load the way a browser would: allowed, blocked or reported, by which directive, through which fallback, matched by which source. It then tries the loads an attacker would try (an injected inline script, a script from any host, a JSONP or CDN host on the allow-list, an injected base tag, a plugin) and shows which get through. It suggests a strict nonce policy and replays the page under it, so the change list is concrete. Success: in two minutes the engineer knows whether injected script can run, which line of the policy lets it, and what to change without breaking the page.

## Positioning

Policy linters grade a header on its own. Nonce grades it against the page it protects and against an attacker, in the browser's own decision order, and shows the stricter policy working on the same page before it is offered.

## Operating Context

A browser tab beside the site's header config, a pull request that changes it, or a pen-test finding. Input is pasted from response headers (DevTools, `curl -I`) or a meta tag, plus the page's resources typed one per line or pasted from console errors. A shared link goes into the PR or the security ticket. In CI the same check runs as `nonce check policy.txt --resources page.txt --fail-on bypass`.

## Capabilities and Constraints

- Several policies at once, enforced and report-only, as browsers combine them.
- Up to 500 resources per page.
- Policies and resources never leave the tab unless the user shares (resource URLs cut to host and first path segment) or asks for an explanation (findings and directives only).
- Built-in examples are made-up sites with real failure shapes.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: source matching follows CSP Level 3 (wildcard hosts, ports, paths, secure scheme upgrades, '*' excluding data:); 'unsafe-inline' is ignored once a nonce or hash is present and event handlers never take a nonce; 'strict-dynamic' replaces the host list; a load must pass every enforced policy; frame-ancestors and report-uri do nothing in a meta tag; the suggested strict policy has no bypass on any example.

## Product Principles

1. Decide every load the way the browser does, and say which directive decided it.
2. Judge a policy against an attacker, not against a checklist.
3. Show the stricter policy working on the same page before offering it.
4. Nothing leaves the tab unless the user asks.

## Accessibility & Inclusion

WCAG 2.2 AA. Allowed, blocked and reported are told by words and marks, never colour alone. Reduced motion respected. Keyboard reachable throughout.
