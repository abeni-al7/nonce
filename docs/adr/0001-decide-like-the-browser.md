# 0001: Decide each load the way the browser does, not by grading the header

## Context

Most CSP checkers read the header and grade it line by line. That misses the questions people actually have: why a given script is blocked, why `'unsafe-inline'` stopped working when a nonce was added, why `frame-src` seems to be ignored (it falls back to `child-src`, then `default-src`), and what happens when a site sends two policies.

## Decision

The core implements the CSP Level 3 decision for a request: the effective directive for its kind, the fallback list, source matching with the spec's rules, and the inline rules (nonce, hash, `'unsafe-inline'` ignored once either is present, `'strict-dynamic'`). Every enforced policy must allow a load; a load blocked only by a report-only policy loads and is reported. Each decision records which policy, which directive in the chain and which source decided it, and the page shows that chain.

## Consequences

The answers match what DevTools prints, so they can be checked against a real browser. The price is that Nonce needs to know what the page loads, which a header alone does not say (ADR 0002). Behaviour that browsers disagree on, or that sits outside the spec, is left out rather than guessed.
