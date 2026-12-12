# 0005: Shared links keep the policies and cut load URLs to host and first segment

## Context

A shared link is meant for a pull request or a security ticket. Policies are not secret (every visitor receives them), but the list of loads can hold page paths and query strings with user or session data in them.

## Decision

The page cuts every URL in the loads to its scheme, host and first path segment before sharing; decisions do not change, because host sources rarely name deeper paths. The server re-checks every URL in the loads and refuses the case if any still carries more, so a client that skipped the cut cannot store it. Explain goes further and sends only origins. The API's database role can read and write rows but not change the schema, which the project owner creates from `docs/schema.sql`.

## Consequences

A host source with a deep path (`https://cdn.example/js/v2/app.js`) can decide differently on a shared copy. That trade is stated on the Share tab.
