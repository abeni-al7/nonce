# 0002: The page's loads are typed or pasted, one per line

## Context

To decide loads, Nonce needs a list of them. A crawler could find them, but only for public pages, only at one moment, and only by sending the site's URL to a server.

## Decision

The user lists the loads in a short line format: `script /app.js`, `script inline nonce=abc`, `script dynamic https://…`, `handler onclick`, `eval`, and so on, with a `page` line for what `'self'` means. Relative URLs resolve against the page. Up to 500 lines are read; lines it cannot read are reported by number and skipped.

## Consequences

The list is as good as the user's knowledge of the page; examples show the format. Nothing leaves the tab, the same list works in CI, and a load that does not exist yet (a planned analytics script) can be checked before it ships.
