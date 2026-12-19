# CodandoTV Monitor

Bilingual (**PT-BR** at `/` and **English** at `/en`) static [Jaspr](https://jaspr.site/) website for monitoring the public health and activity of the [CodandoTV](https://github.com/CodandoTV) GitHub organization, deployed to GitHub Pages at `https://codandotv.github.io/codando-monitor/`.

## Features

- **KPI Summary**: Open issues, total stars across public repositories, and contributor count.
- **Interactive Contributors Strip**: Top 5 contributors with `+N` / "Show less" expansion.
- **Open Issues Explorer**: Filter by repository, group by milestone (with natural version sorting and due dates), and expand long lists.
- **Open Pull Requests Panel**: Filter non-draft open pull requests by repository, toggle Renovate PRs, view target branches and labels, and jump to GitHub.
- **Latest Releases**: Recent non-draft releases with expandable plain-text release notes.
- **Top Repositories**: Top 8 public repositories by star count.
- **WhatsApp Community Digest**: One-click editable Brazilian Portuguese summary with clipboard copy and `wa.me` share link.

## Architecture

Layered architecture enforced by `analysis_options.yaml` and `eagle_eye_config.json`:

- `lib/domain/` — Pure Dart immutable models, formatters, `IssueOrganizer`, `PullRequestOrganizer`, `ReleaseNotesParser`, `WhatsAppDigest`, `SitePaths`, and `SiteContentRepository`.
- `lib/data/` — `JsonSiteContentDataSource`, `GitHubMonitorSource` (public `api.github.com` with optional `GITHUB_TOKEN` and `MONITOR_SKIP_GITHUB=1`), and `SiteContentRepositoryImpl`.
- `lib/di/` — `get_it` service locator.
- `lib/ui/` — Static Jaspr components (`SeoHead`, `SiteHeader`, `StatCards`, `ReposCard`, `SiteFooter`) and `@client` interactive islands (`ContributorsStrip`, `IssuesCard`, `PullRequestsCard`, `ReleasesCard`, `WhatsAppDigestCard`).

## Local Development

```sh
dart pub get
dart run build_runner build --delete-conflicting-outputs

# Run checks
dart format --output=none --set-exit-if-changed lib test
dart analyze
dart test

# Eagle Eye architecture check
dart pub get --directory tool/eagle_eye
dart run --packages=tool/eagle_eye/.dart_tool/package_config.json tool/eagle_eye/bin/run.dart

# Build static site (offline)
MONITOR_SKIP_GITHUB=1 jaspr build --sitemap-domain https://codandotv.github.io/codando-monitor
dart run tool/post_build.dart

# Build static site (live GitHub API)
jaspr build --sitemap-domain https://codandotv.github.io/codando-monitor
dart run tool/post_build.dart
```
