# 0004: Suggest one strict nonce policy and replay the page under it

## Context

The well-known advice is a nonce-based policy with `'strict-dynamic'`. People do not adopt it because they cannot tell what it would break.

## Decision

Nonce suggests `script-src 'nonce-…' 'strict-dynamic' https: 'unsafe-inline'; object-src 'none'; base-uri 'none'`, keeping the page's other directives as they are, adding `'unsafe-eval'` only if the page lists an `eval`, `base-uri 'self'` if it uses `<base>`, and `frame-ancestors 'self'` if none is set. It replays the page's loads with every script tag in the HTML given the nonce and reports what still fails: event handlers, `javascript:` URLs, and anything the kept directives already blocked.

## Consequences

The change list is concrete for this page. The nonce in the suggestion is a placeholder; the page says the server must generate a fresh random one for every response, and Nonce cannot check that it does.
