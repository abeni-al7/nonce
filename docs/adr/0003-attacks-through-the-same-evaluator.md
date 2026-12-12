# 0003: Judge the policy by running an attacker's loads through the same evaluator

## Context

"Is this policy safe" is usually answered with rules of thumb: `'unsafe-inline'` is bad, `*` is bad. Rules of thumb are wrong at the edges: `'unsafe-inline'` is harmless next to a nonce, and `https:` is harmless next to `'strict-dynamic'`.

## Decision

The findings that say injected script can run come from evaluating a fixed list of attempts against the enforced policies with the same code that decides the page's loads: an injected inline script, a script from an attacker's host, a `data:` script, an injected event handler, a `javascript:` link, an injected `<base>`, and a plugin. When the attacker's own host is blocked, each allow-listed host known to serve attacker-usable script (open npm CDNs, JSONP endpoints, public buckets, old AngularJS on public CDNs) is tried too. The page shows the attempts as rows of the same list.

## Consequences

The edge cases fall out of the evaluator instead of being special-cased, and the strict policy can be checked the same way: a test asserts that it lets no attempt through on any example. The list of risky hosts is short and will never be complete; it names the common ones and says why.
