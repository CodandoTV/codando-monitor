# CodandoTV monitor (DSH plugin)

A DeepSeek Harness bundle that adds a **CodandoTV** panel to the Web GUI: every
open issue in the [`CodandoTV`](https://github.com/CodandoTV) GitHub
organization, the pull requests waiting for a maintainer review, the total stars
across its repositories, the latest releases, the people who contributed to
them, a one-click WhatsApp digest, and a LinkedIn post panel built from the same
releases.

![CodandoTV dashboard](docs/dashboard.png)

## What you get

- A **CodandoTV** row in the left sidebar next to your sessions, with a GitHub
  mark. Selecting it opens the dashboard as a main panel.
- Four headline numbers: open issues, pull requests awaiting review, summed
  stars, and unique contributors.
- A top-contributor strip above the feed with the five leading people and a
  `+N` chip that expands the rest.
- A pull-request review queue: open, non-draft pull requests from people (bot
  accounts such as Renovate and Dependabot are excluded) with no current
  approval, oldest first. Each row shows its repository, number, author, age,
  and a changes-requested marker; five rows show initially and one button
  reveals the rest.
- The open-issue feed **grouped by milestone**, with a repository filter, issue
  number, author, age, comment count, and labels. Each group starts with 12
  rows and one button expands every group at once.
- A draggable divider between the issue feed and the latest releases resizes
  the issues panel; double-click restores the even split, and narrow windows
  stack the two cards.
- The latest-releases feed, newest first across the organization, with each
  release's notes clamped to two lines and a per-release expand control.
- A **Mensagem para o WhatsApp / WhatsApp message** panel below the headline
  numbers that drafts a short pt-br WhatsApp message from the latest releases,
  the repositories with commits in the last week, and the headline totals. The
  draft opens with `🚀 *Novidades do CodandoTV*`, is editable, can be copied in
  one click or opened straight in WhatsApp, and closes with an invitation to
  star the repositories, the org's human-centric AI message, and the
  `agent-skills` link. The **Gerar mensagem / Generate message** and **Gerar
  novamente / Regenerate** buttons live inside the panel.
- A **Post para o LinkedIn / LinkedIn post** panel below the headline numbers
  that drafts a plain-text pt-br post with a short intro, up to three releases
  (repository, tag, a one-line pt-br description, and the release link), and the
  same star and `agent-skills` closing. The post is editable, can be copied in
  one click, and opens LinkedIn's composer with a best-effort prefill.
- Top repositories by stars, with language and archived/fork markers.
- A manual **Refresh** button, a silent auto-refresh every minute, and a retry
  15 seconds after a failed section so a transient GitHub error heals itself.
- English and Portuguese copy, following the GUI language.

## Install

### Requirements

- DeepSeek Harness 0.2.x with the Web GUI (the Desktop app or `dsh web`).
- The GitHub CLI (`gh`) installed and signed in with access to the CodandoTV
  organization: `gh auth status`. The plugin reads its data through `gh` and
  never stores a token.
- For the CLI path below, the `dsh` command and `pnpm` on `PATH`. The Desktop
  app ships its own package manager, so the Plugins page needs neither.

### From the Plugins page (recommended)

1. Open the sidebar and select **Plugins**.
2. Paste the repository URL into the install field:
   `https://github.com/CodandoTV/codando-monitor`
3. Confirm the install. DSH adds the dependency, enables the bundle, and mounts
   the **CodandoTV** row in the sidebar.
4. If the row is not there yet, reload the page.

The install screen streams the package-manager output while it runs. A failed
install restores the profile files it changed.

### From the CLI

```sh
dsh plugin --profile <profile> add github:CodandoTV/codando-monitor
```

`dsh plugin add` forwards to pnpm and only adds the dependency to the profile.
Open **Plugins** and turn the **CodandoTV monitor** bundle on so the profile
loads it.

For the Desktop profile, use the Plugins page instead: quit the app before
running package operations from a terminal.

### Local development

```sh
git clone https://github.com/CodandoTV/codando-monitor.git
cd codando-monitor
pnpm install
dsh plugin --profile <profile> add link:/absolute/path/to/codando-monitor
```

The client half is authored under `src/client/` and bundled into the committed
`lib/client.js`. After editing client source, run `pnpm build`; `pnpm test`
verifies the committed bundle is current and runs the unit tests. Enable the
bundle in **Plugins**. A linked install reads the working tree, so code changes
apply after toggling the plugin off and on (or restarting the app).
`lib/client.js` changes need that toggle because the Client module graph caches
the built bundle revision.

### Pin a version

```sh
dsh plugin --profile <profile> add github:CodandoTV/codando-monitor#v0.5.0
```

### Update and uninstall

Git installs are not part of the registry update flow. To update, remove the
bundle in **Plugins** and install it again, or run the `add` command for the
new tag or commit. To uninstall, use **Remove** on the bundle in **Plugins**.

## Standalone Desktop App (Local Node Server)

You can run the exact same dashboard outside DeepSeek Harness as a lightweight
local desktop app with zero runtime dependencies.

### Requirements

- Node.js 18+ and the GitHub CLI (`gh`) signed in (`gh auth status`).

### Launch

```sh
node bin/codando-monitor.mjs
# or
npm start
```

The launcher binds a loopback-only HTTP server on `http://127.0.0.1:4317` and
opens a chromeless desktop window (`--app` mode when Chrome, Brave, Edge,
Chromium, or Vivaldi is installed; otherwise your default browser). Launching it
a second time reuses the running server instead of failing on the port.

#### CLI options

- `-p, --port <port>`: bind a custom port on `127.0.0.1` (or set `PORT`).
- `--browser`: open in a regular browser tab instead of an app window.
- `--no-open`: start the server without launching a browser window.

#### Pin to Dock / Install as App

- **Any Chromium browser or Safari (macOS):** open `http://127.0.0.1:4317` and
  choose **Install App** (Chrome/Edge/Brave) or **File → Add to Dock** (Safari)
  using the built-in Web App Manifest.
- **macOS `.app` launcher (Spotlight & Dock):**

```sh
node scripts/install-macos-app.mjs
```

This creates `~/Applications/CodandoTV Monitor.app`, which launches the local
server and opens the dashboard directly from Spotlight or the Dock.

#### Rebuilding the standalone bundle

After editing `src/client/` or `src/standalone/`, run:

```sh
npm run build
```

This rebuilds both `lib/client.js` (DSH plugin) and `lib/standalone/app.js`
(offline standalone desktop bundle). `npm test` checks that both bundles match
the source tree and runs the full unit test suite.

### Security

Host plugins run inside the DSH process, outside the workspace sandbox, with
the permissions of your user. Install from this repository and review changes
before updating.

## Where the data comes from

The Host half runs the **GitHub CLI already signed in on this machine** (`gh`),
so the plugin never stores or asks for a token. It reads:

| Section | Request |
| --- | --- |
| Organization | `gh api orgs/CodandoTV` |
| Repositories | `gh api --paginate orgs/CodandoTV/repos?type=all` |
| Issues | `gh api --paginate orgs/CodandoTV/issues?state=open&filter=all` (pull requests filtered out) |
| Pull requests | `gh api graphql` searching `org:CodandoTV is:pr is:open` for the author type and review state (bot accounts excluded) |
| Contributors | `gh api repos/CodandoTV/<repo>/contributors` for every non-fork repository |
| Releases | `gh api repos/CodandoTV/<repo>/releases?per_page=30` for every non-fork repository |
| Recent commits | `gh api "search/commits?q=org:CodandoTV committer-date:>=<7 days ago>"` (merge commits skipped) |

Results are cached in Host memory: issues and pull requests for 3 minutes,
repositories for 5, the organization for 30, the contributor sweep for 30, the
release sweep for 10, and the commit search for 5. `?refresh=1` bypasses the
cache; the panel's Refresh button uses it.

Private repositories are included when the signed-in `gh` account can see them.
Forks are excluded from the contributor and release sweeps so upstream authors
and releases are not counted as CodandoTV's, but their stars still count toward
the total. The sweeps read six repositories at a time, so the first paint takes
a few seconds and later reads are instant until the cache expires.

### Grouping and filtering

Issues are grouped by milestone title, sorted numerically (`1.1.0v`, `2.1.0v`,
…), with the **Sem milestone / No milestone** group last. A group header shows
its open-issue count and, when GitHub reports one, the due date. Groups larger
than 12 rows say `showing 12 of N`; the button under the list expands all
groups together.

The repository selector above the feed lists every repository with open issues
and its count. Choosing one filters the feed and every milestone group, changes
the heading to `33 de 149`, and points **Ver no GitHub** at that repository's
issue list. Choosing *Todos os repositórios* restores the organization view.
Both the filter and the expansion are page state; a refresh starts from the
whole organization again.

### Latest releases

Releases from every non-fork repository are merged and sorted by publication
date, newest first. Each row links to the release and shows its repository, tag,
and age; when GitHub returns notes, the first two lines are shown. **Expandir
notas / Expand notes** reveals the full notes and **Recolher notas / Collapse
notes** returns to the preview. Eight rows show initially, and one button reveals
the rest of the loaded releases (up to 30). Drafts are skipped; pre-releases are
listed with a badge.

### Pull requests to review

The review queue counts open pull requests authored by people that have no
current approval. GitHub App bots (Renovate, Dependabot, …) are excluded by
their GraphQL author type, and drafts are hidden. An earlier approval followed
by a changes-requested review does not count as approved, so that pull request
stays in the queue and its row carries a **changes requested / mudanças
solicitadas** badge. Rows are ordered oldest first; five show initially and
**Ver todos / Show all** reveals the rest. The heading links to the
organization-wide open-pull-request search on GitHub.

The queue reads one GraphQL search page capped at 100 open pull requests. When
the organization has more, the card says only the first 100 are considered. A
failed read shows a warning and the card's error line instead of a misleading
zero.

### WhatsApp message

The **Mensagem para o WhatsApp / WhatsApp message** panel sits below the
headline numbers, just above the LinkedIn post panel, and is always visible.
**Gerar mensagem / Generate message** drafts an editable card with a short digest
written in Brazilian Portuguese (independent of the GUI language), formatted for
WhatsApp with `*bold*`, bullets, and emojis.
The digest opens with `🚀 *Novidades do CodandoTV*` and covers the latest
releases across the organization (up to four lines, at most two per repository,
so platform variants such as Kotlin and Flutter both make it), the repositories
with commits in the last seven days (up to four, showing how many commits each
repository got), and the open-issue, contributor, and star totals when known.
The digest keeps raw English commit subjects out of the copy; the commit count
still shows which repositories moved. The closing block invites people to star
the repositories, says the organization uses AI with people at the center, and
links to the `agent-skills` repository.

**Copiar / Copy** writes the draft to the clipboard, keeping any edit you made;
**Abrir no WhatsApp / Open in WhatsApp** opens `wa.me` with the text pre-filled.
**Limpar / Clear** returns to the empty state and **Gerar novamente /
Regenerate** rebuilds the draft from the latest data. The digest is built only
from data the panel already loaded, so it does not trigger a GitHub read of its
own.

### LinkedIn post

The **Post para o LinkedIn / LinkedIn post** panel sits just below the WhatsApp
panel and is always visible. **Gerar post / Generate post** drafts a
plain-text, Brazilian Portuguese post from the releases already loaded:

- The headline `🚀 Novidades do CodandoTV` and the short pt-br intro
  `Confira as novidades mais recentes dos nossos projetos:`.
- Up to three releases, at most two from the same repository, newest first. Each
  block shows the repository and tag, the relative age, a one-line pt-br
  description, and the full release URL. Pre-releases get a "prévia" sentence;
  other releases say a new version was published. Raw release notes are not
  copied into the post because they are usually written in English.
- The star and `agent-skills` closing links.

The draft is editable. **Copiar / Copy** keeps any edit, and **Abrir LinkedIn /
Open LinkedIn** opens LinkedIn's composer with a best-effort `text=` prefill;
because LinkedIn can ignore that parameter, the panel's hint and copy button
remain the reliable path. **Limpar / Clear** returns to the empty state and
**Gerar novamente / Regenerate** rebuilds the draft from the latest data. With
no releases, the panel still drafts a short fallback with the organization link.
Like the WhatsApp digest, the LinkedIn post triggers no GitHub read of its own.

## Client routes

| Route | Returns |
| --- | --- |
| `GET /api/codando-monitor/snapshot` | organization, repositories, stars, open issues, pull requests awaiting review |
| `GET /api/codando-monitor/contributors` | deduplicated contributors and per-login totals |
| `GET /api/codando-monitor/releases` | newest releases with notes and per-repository failures |
| `GET /api/codando-monitor/activity` | commits from the last seven days across the organization |

All are exact Fetch routes on the authenticated `/api` bridge and return JSON.
A total `gh` failure answers `503` with `{ ok: false, error }`; the panel renders
that diagnostic instead of an empty dashboard.

## Architecture

The Host (`lib/`, Node ESM) and the Client (`src/client/`, bundled to
`lib/client.js`) are separate module trees, each split by responsibility.

Host:

- `lib/index.js` declares the plugin (`name`, `inject`) and starts route
  registration; it holds no reads or payload shaping.
- `lib/routes.js` is the HTTP boundary: the four exact Fetch routes, `?refresh=1`
  parsing, JSON responses, and the `503` diagnostic.
- `lib/service/monitor.js` owns the process-wide caches and the failure policy:
  settle each read, collect warnings, fall back to stale data, throw only when
  every source failed.
- `lib/domain/dashboard.js` is pure projection code. It receives normalized
  values and returns the exact JSON bodies the panel consumes.
- `lib/data/` is the edge: the `gh` process adapter, the TTL cache, and the
  normalized GitHub reads (REST and the GraphQL pull-request search) and
  repository sweeps.

Dependency direction: `index → routes → service → domain`, and
`service → data`. Nothing in `domain/` performs I/O or knows about caches.

Client:

- `src/client/index.js` is the only Cordis wiring: dictionaries and the sidebar
  and main slots.
- `src/client/ui/` holds the React components, the dashboard state hook, and
  the shared style tokens.
- `src/client/domain/` holds pure logic: milestone grouping and filtering,
  release-note extraction, split clamping, formatting, the pull-request search
  link, and the WhatsApp and LinkedIn message builders.
- `src/client/data/api.js` is the only `fetch` call.

Dependency direction: `ui → {domain, data}`; `domain/` imports no React, DOM,
or network code.

`scripts/build-client.mjs` bundles `src/client/index.js` with esbuild and wraps
the result in the single `window.__ModuleLoader__.load(...)` registration the
DSH web loader expects. Only `react` stays external. The generated
`lib/client.js` is committed, so installs and updates never need a build step;
contributors rebuild it with `pnpm build`.

## Layout

```
codando-monitor/
├── package.json              bundle, client, desktop, build, and test declarations
├── pnpm-lock.yaml            reproducible dev tooling
├── pnpm-workspace.yaml       allows esbuild's install script
├── cordis.patch.yml          inserts the plugin entry into the profile
├── bin/
│   └── codando-monitor.mjs   local desktop app launcher (127.0.0.1 + --app window)
├── scripts/
│   ├── build-client.mjs      bundles src/client into lib/client.js
│   ├── build-standalone.mjs  bundles src/standalone + React into lib/standalone/app.js
│   └── install-macos-app.mjs generates ~/Applications/CodandoTV Monitor.app
├── lib/                      shipped Host half (Node ESM)
│   ├── index.js              plugin entry: name, inject, apply
│   ├── config.js             organization, cache TTLs, timeouts, caps
│   ├── errors.js             readable diagnostics
│   ├── routes.js             Fetch routes and JSON responses
│   ├── server.js             loopback node:http server for standalone desktop mode
│   ├── data/                 gh adapter, TTL cache, GitHub reads
│   ├── domain/               pure dashboard projections
│   ├── service/              cache + failure policy
│   ├── client.js             generated DSH Client bundle
│   └── standalone/app.js     generated offline standalone desktop bundle
├── src/
│   ├── client/               authored Client source (shared by DSH and desktop)
│   │   ├── index.js          dictionaries and slots
│   │   ├── config.js         routes, timers, page sizes
│   │   ├── react.js          React boundary
│   │   ├── data/             route access
│   │   ├── domain/           pure client logic
│   │   ├── locales/          English and Portuguese copy
│   │   └── ui/               dashboard components
│   └── standalone/           standalone shell (i18n, theme/language bar, React root)
├── test/                     node:test unit, server, and bundle tests
├── docs/dashboard.png        screenshot used above
├── LICENSE                   MIT
└── .gitignore
```

## Troubleshooting

If the panel shows **Could not load GitHub data**, run `gh auth status` and
`gh api orgs/CodandoTV` in a terminal. The panel prints the first diagnostic
line from `gh`. A contributor strip or releases card that reports a partial read
still shows the data it could read; the footer names the repositories that
failed.
