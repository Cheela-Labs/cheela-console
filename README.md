# Cheela Console

The publisher interface for the Cheela search index. Register a site, prove you
own it, and see what we read from it.

Built from `Cheela Console.dc.html` in the Claude Design project, against the
Cheela Labs design system — one warm accent (`#FFA600`), Ranade for display and
body, JetBrains Mono for anything code-adjacent, a fixed dark rail and a themed
content area.

## Where it sits

Three services, three jobs:

| | |
|---|---|
| `apps/console` | this app — what a **publisher** sees about **their own site** |
| `apps/search-console` | the API behind it (port 3007): domains, verification, capabilities, crawl |
| `apps/dashboard` | a different product — the agent platform. Owns the **account** |

The console has no sign-in page and should not grow one. It shares a session
with the dashboard through the `.cheelalabs.com` cookie, so it runs SuperTokens
for session *verification and refresh* only; an unauthenticated visitor is sent
to the dashboard and returned. A second set of sign-in, sign-up, reset-password
and verify-email screens would be four more surfaces to keep in step for no new
capability.

Every call to `apps/search-console` goes through `app/api/console/[...path]`,
which forwards the SuperTokens access token as `Authorization: Bearer …` —
which is exactly what that gateway already accepts. Server components call it
directly with the same token from the cookie.

## Screens

Eight, numbered in the sidebar because they are a sequence a publisher moves
through rather than eight unrelated tabs.

| | Screen | Behind it |
|---|---|---|
| 01 | Overview | `GET /v1/domains/:id/overview` |
| 02 | Queries | **nothing yet** — see below |
| 03 | Pages | `GET /v1/domains/:id/pages` |
| 04 | Indexing | `GET /v1/domains/:id/indexing` |
| 05 | Capabilities | `POST /v1/capabilities/sync` (partial) |
| 06 | Add property | `POST`/`GET /v1/domains`, `POST /v1/domains/:id/verify` |
| 07 | Credits | **nothing yet** |
| 08 | Embed | **nothing yet** |

### The screens that are deliberately blank

Three of the designed screens have no service behind them. They ship as empty
states that name what is missing, rather than with the design's example
numbers, because a console showing a balance nobody can spend or a citation
count nobody measured is worse than one that says it does not know yet.

- **Queries** needs a citation log. `search.query_log` records the query and
  which domains answered it; nothing records *which document was cited*, and
  `search.result_clicks` exists with no writer.
- **Credits** needs a billing service. `apps/server` has metering and a credit
  ledger for the agent platform; the search plane has no equivalent and no
  per-property meter.
- **Embed** needs an API-key service. `packages/web-component` is the widget
  itself; nothing mints or scopes a publisher key for it.

Two smaller gaps are called out in place rather than faked: **Capabilities**
shows the manifest sync and its errors verbatim, but not the design's
permission switches (quote / images / recrawl / training) — there are no
consent columns on `capability.capabilities` and nothing reads a per-property
policy when an answer is built. And **Add property** shows no per-property
role, because `site.domains` has one `owner_id` and no sharing; a column that
always said "Owner" would imply a feature.

## Running it

```bash
pnpm --filter @cheela/search-console dev   # the API, :3007
pnpm --filter @cheela/console dev          # this app, :3006
```

| Variable | |
|---|---|
| `CONSOLE_API_URL` | `apps/search-console`, default `http://localhost:3007` |
| `NEXT_PUBLIC_DASHBOARD_ORIGIN` | where to send someone to sign in |
| `SUPERTOKENS_CONNECTION_URI` | required — the app refuses to start without it |
| `SUPERTOKENS_API_KEY`, `SUPERTOKENS_API_DOMAIN`, `SUPERTOKENS_WEBSITE_DOMAIN` | as the dashboard sets them |

## A note on the copying

`components/ui/`, the token block in `app/globals.css`, the fonts and the
middleware are copies of `apps/dashboard`'s, not imports. That is the repo's
policy, not an oversight: every app builds standalone from its own subtree
mirror, where a `workspace:` dependency cannot resolve. `tooling/verify-standalone.mjs`
fails the build if that stops being true.

The one deliberate divergence is the theme. The dashboard hardcodes
`color-scheme: dark`; the console is light by default with a toggle, so its
semantic tokens are redefined under `[data-theme="dark"]` and every utility
follows without a class changing.
