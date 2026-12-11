# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[SemVer](https://semver.org).

## Unreleased

## 0.7.4 - 2026-12-09

### Added

- **Telling people when work is done: `notify`.** `agent()`, `run.followUp()`, `agentBatches.start()`, `monitors.create()` / `update()` and `projects.create()` take `notify`, a list of `{ channel, on }`: who hears when a run is answered, stopped or failed (a table: once every row has ended; a monitor or project: each scheduled run, by `on` — `every`, `change`, `failure`, or `agent` for only what the agent sends itself). `arc.notifyChannels()` lists the channels (the built-in bell and members' email, the workspace's Slack, Discord, Teams, Google Chat and webhook channels) and the workspace's default. New types `NotifyEntry`, `NotifyOn`, `NotifyChannel` and `NotifyChannelList`. Needs an API with notifications: until they are live on it, `notifyChannels()` answers 404.

## 0.7.3 - 2026-11-24

### Changed

- **A search no longer says which engine read it, and costs one price.** Since 24 Nov 2026 the API answers a web search with its results alone -- `position`, `url`, `title`, `snippet`, `source`, and a news result's `publisher` and `age` -- at 8 credits whichever engine answered (8 for Google's and 4 for DuckDuckGo's or Bing's until then). `WebSearchHit.engine`, `WebSearchResult.engine`, `rung` and `attempts`, `SearchSummary.engine` and `rung`, `LimitNotice.engine`, and the `SearchAttempt` and `EngineLimit` types are optional and deprecated, kept so code that names them still compiles; the API no longer sends them. `WebSearchResult.tookMs` is typed.

## 0.7.2 - 2026-11-13

### Added

- **A one-off scrape or crawl writes where it names.** `scrape`, `scrapeOne` and `crawl` take a `destination` option, the id of one of the workspace's destinations (a database, a warehouse, a bucket): when the job is done its pages are written there as well as returned, and the job says how the write went under `destinationSync`. The API has accepted it since 1 Oct 2026.
- **`maxTier: 'auto'`** is typed on `crawl`: as high as the plan allows, as the API accepts.

## 0.7.1 - 2026-11-12

### Changed

- **mesharc.dev runs the agent** since 12 Nov 2026: the README no longer says it refuses agent runs, follow-ups, agent tables, agent monitors and triggers that start an agent run. No code changes; a deployment not set up for agents still refuses them with 501 `agents_unavailable`.

## 0.7.0 - 2026-11-12

The agent features below -- runs, follow-ups, agent tables, agent monitors, and triggers that start an agent run -- need a deployment that runs agents. mesharc.dev does not yet: it refuses them with 501 `agents_unavailable`, which the client rejects as `MeshArcError`.

### Added

- **What a limit held back, typed.** Since 10 Nov 2026 a page a limit stopped -- the plan's tier, the free plan's stealth trial, the credits left -- carries `limit` (`PageLimit`), and a crawl, scrape, batch or search answer `notices` (`LimitNotice[]`, a line per reason); `crawl.notices` reads them off a crawl, `WebSearchResult` has `notices` and each `SearchAttempt` its `limit` (`EngineLimit`: the tier it needed and why). `StealthAllowance` types the free plan's stealth trial on `usage()` (`credits.stealth`) and `billing()` (`month.stealth`).
- **The agent's saved logins need no picking.** `agent()`, `run.followUp()` and `agentBatches` take `logins`, the saved logins the agent may sign in with: left out, every one (`'auto'`); `'none'`, or a list of login ids, changes that. The agent reads pages signed out, as the public sees them, and signs in page by page where a page needs the account, with the login for that page's site. `loginId` is the older form of a list of one.
- **Follow-ups and conversations.** `run.followUp(prompt, opts)` asks the next question in a run's conversation and resolves to its `AgentRun`; `arc.conversations({ q, limit })` walks the workspace's conversations, `arc.conversation(id)` reads one with every run in it.
- **`agent()` takes `loginId`, `dataConnections` and `proposals`**: a saved login its site is read with; up to two data-provider connections (People Data Labs, Financial Modeling Prep) the agent looks company and financial data up with on your own key, at no MeshArc credits, each record a source `{ url, title, provider }`; and leave to propose things to watch. Each is sent only when given.
- **`arc.agentBatches`: the agent over every row of a table** — `preview`, `start`, `get`, `rows`, `wait`, `list`, `cancel` and `export`.
- **Monitors in full**: `monitors.create` and `update` take `budget`, `alerts`, `addToProject`, `rows`, `destination` and `sentiment`; new `monitors.overview`, `rows`, `rowsPage`, `row`, `rowEvents` and `exportRows`.
- **`arc.triggers`, `arc.proposals` and `arc.estimate(kind, schedule, opts)`.**
- **Sub-accounts**: `arc.subAccounts` makes and manages workspaces for your customers, and `arc.asSubAccount(id)` (or `new MeshArc(key, { tenant })`) is a client whose every request carries `X-MeshArc-Tenant`; `TENANT_HEADER` names it.
- **`arc.connections` and `arc.logins`**: the workspace's connections, a data provider among them, and its saved logins. Admin keys only.
- **`arc.billing()`, `arc.cancelBatch(id)`, `arc.webhookDeliveries(projectId, limit)`, `arc.testWebhook(projectId)` and `crawl.page(url)`**, which the Python client already had: the Billing screen's plan, spend and charges; stopping a scrape batch; a project webhook's deliveries and a test message; one page of a crawl in full.
- **A crawl's `webhook` takes `include: ['markdown']`**, which puts each page's markdown in the `crawl.page` messages (about 1 MB a message, the rest by a `contentUrl`). The API has accepted it since 23 October 2026; the type did not allow it.

### Fixed

- **A search no engine answered says why: `outcome`.** It stays `blocked`, which `webSearch` resolves as before, and since 12 Nov 2026 the API adds `outcome` (typed on `WebSearchResult` and `SearchSummary`): `'no_results'` when every engine refused or had nothing (free), `null` when the search did not run because the credits left could not pay for a results page. A `no_results` status is read too. `SearchAttempt` types `outsideDomains`, `listed` and `added`.

- `agentBatches.wait()` waits while a table is `cancelling` -- its rows still stopping -- and resolves once it has ended. It resolved at `cancelling`, before the rows had stopped.
- `run.followsRunId` and `run.followedBy`, and the same fields on `AgentEnvelope` and `AgentSummary`, name the message a follow-up follows and the one asked after it.
- The `Monitor` type has `budget`, `spentThisMonth`, `alerts`, `addToProject`, `rows`, `destination` and `sentiment`; `MonitorRun` has `addedToProject`, `rows`, `destinationSync`, `triggeredBy`, `partial` and `sentimentPending`, as the API returns them. A records monitor's `rows.key` may be one column or several.
- `sentiment` on `monitors.create` and `update` is `false` or `{ connectionId, only }`; `true` was allowed by the type but always refused by the API.
- `monitors.rows(id, { q })` finds a record however far down the list it is, and `total` counts the matches. The API now searches every record before cutting a page; before, a search looked at one page only.

## 0.6.0 - 2026-10-14

The version jumps from 0.2.0 so the Node and Python clients share a number for the same API.

### Added

- **Web search, so a script can find pages as well as read them.** `arc.webSearch(query, opts)` returns the results for a query — title, URL, snippet and the engine each came from — and, with `scrape`, each result's page too; it waits for the search to finish, and a search every engine refused resolves with status `blocked` rather than throwing. `news: true` reads the engines' news results instead, each with its `publisher` and `age`, and `page` (1 to 10) reads further in, page 2 being results 11 to 20. `arc.getSearch(id)` reads a search as it stands now, and `arc.searches({ q, limit })` yields the workspace's searches, newest first. The types `WebSearchOptions`, `WebSearchResult`, `WebSearchHit`, `SearchAttempt` and `SearchSummary` are exported. Needs a key that can write.
- **The agent, so a script can ask a question and get an answer instead of reading pages itself.** `arc.agent(prompt, opts)` starts a run that searches, reads pages and answers — as JSON matching `schema` when one is given, `{ text }` otherwise — with the pages it drew on under `sources` and, for a schema answer, the page each value came from under `run.fieldSources`; `urls`, `allowedDomains`, `maxSteps` and `maxCredits` bound it, and a run that reaches `maxCredits` stops with status `credit_limit` and `{ partial }`. `webhook` (a URL, or `{ url, events, metadata }`) is told of the run's life, its signing secret `run.webhookSecret`, once; `connectionId` runs it on one of the workspace's own LLM connections. It resolves to an `AgentRun`: `wait()` resolves at `done`, `cancelled` or `credit_limit` and throws on `error`, `refresh()` reads it now, `trace()` yields its steps as they happen, `cancel()` asks it to stop (as does `arc.cancelAgent(id)`, by the run's id, in one request), and `continue({ maxCredits, maxSteps, apiTimeoutS, idempotencyKey })` carries on a run stopped at `credit_limit` as a new run on the same thread, which keeps the stopped run's webhook and `webhookSecret` (409 `conflict` for a run that cannot be continued, 410 `expired` past its keep date, 400 when its LLM connection can no longer be used). `run.continuesRunId` / `run.continuedBy` link a run to the one it carried on and the one that carried it on. `arc.getAgent(id)` reattaches to a run, throwing `MeshArcError` 410 with code `expired` once it is past its 7 days, and `arc.agentRuns({ status, model, since, until, limit })` yields the workspace's runs, newest first; `since` / `until` take a string or a `Date`, and an invalid `Date` throws a `TypeError` before any request. The types `AgentOptions`, `AgentEnvelope`, `AgentSource`, `AgentFieldSource`, `AgentEvent`, `AgentTrace`, `AgentSummary`, `AgentStatus`, `AgentContinueOptions`, `AgentRunsOptions` and `WebhookSpec` are exported. Needs a key that can write. A deployment that runs no agents refuses a run with status 501.
- **Monitors, so a script can ask a search or a question again on a schedule and hear when the answer changes.** A namespace beside `arc.projects` and `arc.runs`: `arc.monitors.create(kind, request, schedule, { name, webhook, baselineId, idempotencyKey })` keeps a search or an agent request and runs it hourly, daily or weekly, each run compared with the last one that answered; its webhook hears `search.changed` / `agent.changed`. `request` is typed by kind — a `SearchMonitorRequest` (`query`, `limit`, `sources`, `page`, `country`, `lang`, `freshness`, `includeDomains`, `excludeDomains`; a news monitor is `sources: ['news']`, and there is no `scrape`) or an `AgentMonitorRequest` (`prompt`, `urls`, `schema`, `maxCredits`, `maxSteps`, `allowedDomains`, `connectionId`) — so a `webSearch` option such as `news: true` is a type error rather than silently ignored. `monitors.list({ kind })`, `get`, `update`, `pause`, `resume`, `run` (409 `conflict` while a run is under way, 402 `credits_exhausted` when the credits are spent), `runs(id, { limit })`, which yields the runs newest first, and `delete` manage them. `arc.monitor()`, the job queue, is unchanged. The types `Monitors`, `Monitor`, `MonitorRun`, `MonitorKind`, `MonitorSchedule`, `SearchMonitorRequest`, `AgentMonitorRequest`, `CreateMonitorOptions` and `MonitorUpdate` are exported. Needs a key that can write; an agent monitor also needs a deployment that runs agents.

### Changed

- **Breaking for code that told the two apart by class:** `MeshArcTimeoutError` now extends `MeshArcError`, with status 0 and code `timeout`, so a `catch` that checks `instanceof MeshArcError` first now also catches job timeouts. Tell them apart with `instanceof MeshArcTimeoutError` (checked first) or by `jobId`. The message is unchanged.

### Fixed

- `call()` on a 200 response with an empty body resolves to `undefined` instead of throwing a `SyntaxError`.
- The README and the `agent()` docs say what an agent run's tokens cost: the model provider's price plus 20%, or 1 credit per 1,000 tokens on the workspace's own connection. They said "the LLM rate".
- The README's error table lists `credits_exhausted` (402), the code the API sends when the workspace's credits are spent; it said `plan_limit` covered that.
- The `ExportOptions` types list every dataset and format the API offers: `rows`, `row-events`, `llms` and `llms-full` beside the earlier five, and `txt` beside `jsonl` and `csv`.

## 0.2.0 - 2026-09-28

### Added

- The client paces itself against the API key's rate limit. When a response's `X-RateLimit-Remaining` header shows the key is almost out of requests, the next request and the waiting loops hold until the window resets instead of being refused. `arc.pace()` does the same wait on demand.

### Changed

- Requires Node 20 or newer. Node 18 reached its end of life in April 2025.

### Fixed

- TypeScript projects that load the package with `require()` get the CommonJS type declarations. They were given the ESM ones before.

## 0.1.3

- The API key is kept private: it is never printed by `console.log` or `util.inspect`.
- The base URL must be `https://`; plain `http://` is accepted only for `localhost`, so the key is never sent in clear text.
- Ids are sent as single URL path segments, so an id can never reach another route.
- `SECURITY.md`: how to report a vulnerability, and what the client does with your data.

## 0.1.2

- Requests time out (150 s by default; `timeoutMs`) and are retried on 429, 502, 503, 504 and network failures when safe to repeat (`maxRetries`, default 2), honouring `Retry-After`.
- `MeshArcTimeoutError` for a job the client stopped waiting for; it carries the job id.
- Network and timeout failures throw `MeshArcError` with status 0 and code `network` / `timeout`.
- Typed option objects for `crawl`, `map`, `scrape`, `export` and `createKey`.
- A CommonJS build beside the ESM one (`require('mesharc')` works).
- `raw()` shares the transport with `call()`: the same headers, errors and retries.

## 0.1.1

- The README, reorganised; the client needs only an API key.

## 0.1.0

- First release.
