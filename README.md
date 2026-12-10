# CodandoTV monitor (DSH plugin)

A DeepSeek Harness bundle that adds a **CodandoTV** panel to the Web GUI: every
open issue in the [`CodandoTV`](https://github.com/CodandoTV) GitHub
organization, the total stars across its repositories, the latest releases, the
people who contributed to them, and a one-click WhatsApp digest of what shipped
lately.

![CodandoTV dashboard](docs/dashboard.png)

## What you get

- A **CodandoTV** row in the left sidebar next to your sessions, with a GitHub
  mark. Selecting it opens the dashboard as a main panel.
- Three headline numbers: open issues, summed stars, unique contributors.
- A top-contributor strip above the feed with the five leading people and a
  `+N` chip that expands the rest.
- The open-issue feed **grouped by milestone**, with a repository filter, issue
  number, author, age, comment count, and labels. Each group starts with 12
  rows and one button expands every group at once.
- A draggable divider between the issue feed and the latest releases resizes
  the issues panel; double-click restores the even split, and narrow windows
  stack the two cards.
- The latest-releases feed, newest first across the organization, with each
  release's notes clamped to two lines and a per-release expand control.
- A **Gerar mensagem / Generate message** button that drafts a short pt-br
  WhatsApp message from the latest releases, the repositories with commits in
  the last week, and the headline totals. The draft is editable, can be copied
  in one click or opened straight in WhatsApp, and closes with an invitation to
  star the repositories, the org's human-centric AI message, and the
  `agent-skills` link.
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
dsh plugin --profile <profile> add github:CodandoTV/codando-monitor#v0.4.1
```

### Update and uninstall

Git installs are not part of the registry update flow. To update, remove the
bundle in **Plugins** and install it again, or run the `add` command for the
new tag or commit. To uninstall, use **Remove** on the bundle in **Plugins**.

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
| Contributors | `gh api repos/CodandoTV/<repo>/contributors` for every non-fork repository |
| Releases | `gh api repos/CodandoTV/<repo>/releases?per_page=30` for every non-fork repository |
| Recent commits | `gh api "search/commits?q=org:CodandoTV committer-date:>=<7 days ago>"` (merge commits skipped) |

Results are cached in Host memory: issues for 3 minutes, repositories for 5,
the organization for 30, the contributor sweep for 30, the release sweep for
10, and the commit search for 5. `?refresh=1` bypasses the cache; the panel's
Refresh button uses it.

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

### WhatsApp message

**Gerar mensagem / Generate message**, in the header next to Refresh, opens an
editable card with a short digest written in Brazilian Portuguese (independent
of the GUI language), formatted for WhatsApp with `*bold*`, bullets, and emojis.
It covers the latest releases across the organization (up to four lines, at most
two per repository, so platform variants such as Kotlin and Flutter both make
it), the repositories with commits in the last seven days (up to four, showing
the newest meaningful commit and how many each repository got), and the
open-issue, contributor, and star totals when known. The closing block invites
people to star the repositories, says the organization uses AI with people at
the center, and links to the `agent-skills` repository.

**Copiar / Copy** writes the draft to the clipboard, keeping any edit you made;
**Abrir no WhatsApp / Open in WhatsApp** opens `wa.me` with the text pre-filled.
The digest is built only from data the panel already loaded, so it does not
trigger a GitHub read of its own.

## Client routes

| Route | Returns |
| --- | --- |
| `GET /api/codando-monitor/snapshot` | organization, repositories, stars, open issues |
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
  normalized GitHub reads and repository sweeps.

Dependency direction: `index → routes → service → domain`, and
`service → data`. Nothing in `domain/` performs I/O or knows about caches.

Client:

- `src/client/index.js` is the only Cordis wiring: dictionaries and the sidebar
  and main slots.
- `src/client/ui/` holds the React components, the dashboard state hook, and
  the shared style tokens.
- `src/client/domain/` holds pure logic: milestone grouping and filtering,
  release-note extraction, split clamping, formatting, and the WhatsApp digest
  builder.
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
├── package.json              bundle, client, build, and test declarations
├── pnpm-lock.yaml            reproducible dev tooling
├── pnpm-workspace.yaml       allows esbuild's install script
├── cordis.patch.yml          inserts the plugin entry into the profile
├── scripts/build-client.mjs  bundles src/client into lib/client.js
├── lib/                      shipped Host half (Node ESM)
│   ├── index.js              plugin entry: name, inject, apply
│   ├── config.js             organization, cache TTLs, timeouts, caps
│   ├── errors.js             readable diagnostics
│   ├── routes.js             Fetch routes and JSON responses
│   ├── data/                 gh adapter, TTL cache, GitHub reads
│   ├── domain/               pure dashboard projections
│   ├── service/              cache + failure policy
│   └── client.js             generated Client bundle
├── src/client/               authored Client source
│   ├── index.js              dictionaries and slots
│   ├── config.js             routes, timers, page sizes
│   ├── react.js              React boundary
│   ├── data/                 route access
│   ├── domain/               pure client logic
│   ├── locales/              English and Portuguese copy
│   └── ui/                   dashboard components
├── test/                     node:test unit and bundle tests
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
