/**
 * CodandoTV GitHub monitor — Host half.
 *
 * Reads the organization through the GitHub CLI that is already signed in on
 * this machine (`gh`), so the plugin never stores a token itself. Three exact
 * Fetch routes answer the browser panel:
 *
 *   GET /api/codando-monitor/snapshot      organization, repos, stars, open issues
 *   GET /api/codando-monitor/contributors  unique contributors across the org
 *   GET /api/codando-monitor/releases      newest releases across the org
 *
 * All accept `?refresh=1` to bypass the in-memory cache. Results are cached
 * because GitHub asks clients to cache, and because the contributor and
 * release sweeps cost one request per repository.
 */
import { execFile } from "node:child_process";

/** The GitHub organization this build of the plugin watches. */
const ORG = "CodandoTV";

/** Cache lifetimes: cheap reads refresh often, the sweeps rarely. */
const TTL = {
  org: 30 * 60_000,
  repos: 5 * 60_000,
  issues: 3 * 60_000,
  contributors: 30 * 60_000,
  releases: 10 * 60_000,
};

/** Independent ceilings for one `gh` run. */
const GH_TIMEOUT_MS = 45_000;
const GH_MAX_BUFFER = 32 * 1024 * 1024;

/** How many repository lists one sweep reads at once. */
const SWEEP_CONCURRENCY = 6;

/** Safety cap on the issue list carried to the browser. */
const MAX_ISSUES = 1000;

/** How many releases are fetched per repository, and carried to the browser. */
const RELEASES_PER_REPO = 30;
const MAX_RELEASES = 30;

export const name = "codando-monitor";
export const inject = ["connection"];

/** Cache key for the routes, so a reload and a retry share one sweep. */
const caches = {
  org: createCache(TTL.org),
  repos: createCache(TTL.repos),
  issues: createCache(TTL.issues),
  contributors: createCache(TTL.contributors),
  releases: createCache(TTL.releases),
};

/**
 * One TTL cache with in-flight de-duplication. A failed refresh falls back to
 * the last good value and reports the error, so a transient GitHub failure does
 * not blank the panel.
 *
 * @param ttl - how long a value stays fresh, in milliseconds.
 * @returns a reader taking a loader and a force flag.
 */
function createCache(ttl) {
  let at = 0;
  let value;
  let pending;

  return async function read(loader, force = false) {
    if (!force && at !== 0 && Date.now() - at < ttl) {
      return { value, at, cached: true };
    }
    if (pending !== undefined) return pending;

    pending = (async () => {
      try {
        const next = await loader();
        value = next;
        at = Date.now();
        return { value, at, cached: false };
      } catch (error) {
        if (at !== 0) {
          return { value, at, cached: true, error: messageOf(error) };
        }
        throw error;
      } finally {
        pending = undefined;
      }
    })();

    return pending;
  };
}

/** Keep credentials and harness internals away from the child process. */
function ghEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/KEY|PASSWORD|SECRET|TOKEN/i.test(key)) delete env[key];
  }
  return Object.assign(env, {
    GH_PROMPT_DISABLED: "1",
    GH_NO_UPDATE_NOTIFIER: "1",
    GH_PAGER: "cat",
    NO_COLOR: "1",
    CLICOLOR: "0",
  });
}

/**
 * Run one `gh` command and return its trimmed stdout.
 *
 * @param args - argument vector, without the executable.
 * @returns stdout text.
 */
function runGh(args) {
  return new Promise((resolve, reject) => {
    execFile(
      "gh",
      args,
      {
        env: ghEnv(),
        timeout: GH_TIMEOUT_MS,
        maxBuffer: GH_MAX_BUFFER,
        encoding: "utf8",
      },
      (error, stdout, stderr) => {
        if (error !== null) {
          const line = String(stderr || error.message || "")
            .split("\n")
            .map((entry) => entry.trim())
            .find((entry) => entry.length > 0);
          reject(new Error(line ?? "gh failed"));
          return;
        }
        resolve(String(stdout).trim());
      },
    );
  });
}

/**
 * Parse one `gh api` answer.
 *
 * @param args - argument vector for `gh`.
 * @returns the decoded JSON value, or null for an empty answer.
 */
async function ghJson(args) {
  const out = await runGh(args);
  return out === "" ? null : JSON.parse(out);
}

/**
 * Read every page of one REST endpoint. `--slurp` makes `gh` print one JSON
 * document per page, which is flattened here.
 *
 * @param path - REST path including its query string.
 * @returns the concatenated rows of every page.
 */
async function ghPages(path) {
  const pages = await ghJson(["api", "--paginate", "--slurp", path]);
  const rows = [];
  for (const page of Array.isArray(pages) ? pages : []) {
    if (Array.isArray(page)) rows.push(...page);
    else if (page !== null && typeof page === "object") rows.push(page);
  }
  return rows;
}

/** The organization profile the panel header shows. */
async function loadOrg() {
  const org = await ghJson(["api", `orgs/${ORG}`]);
  return {
    login: org.login ?? ORG,
    name: org.name ?? org.login ?? ORG,
    description: org.description ?? "",
    avatarUrl: org.avatar_url ?? null,
    url: org.html_url ?? `https://github.com/${ORG}`,
    followers: org.followers ?? 0,
    publicRepos: org.public_repos ?? 0,
  };
}

/** Every repository the signed-in user can see, private ones included. */
async function loadRepos() {
  const rows = await ghPages(`orgs/${ORG}/repos?per_page=100&type=all`);
  return rows.map((repo) => ({
    name: repo.name,
    fullName: repo.full_name ?? `${ORG}/${repo.name}`,
    url: repo.html_url ?? `https://github.com/${ORG}/${repo.name}`,
    description: repo.description ?? "",
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    openIssues: repo.open_issues_count ?? 0,
    language: repo.language ?? null,
    archived: repo.archived === true,
    fork: repo.fork === true,
    pushedAt: repo.pushed_at ?? null,
  }));
}

/** Every open issue in the organization, pull requests excluded. */
async function loadIssues() {
  const rows = await ghPages(`orgs/${ORG}/issues?state=open&per_page=100&filter=all`);
  return rows
    .filter((issue) => issue.pull_request === undefined)
    .map((issue) => ({
      number: issue.number,
      title: issue.title,
      url: issue.html_url,
      repo: String(issue.repository_url ?? "").split("/repos/")[1] ?? "",
      author: issue.user?.login ?? "ghost",
      authorUrl: issue.user?.html_url ?? null,
      avatarUrl: issue.user?.avatar_url ?? null,
      labels: Array.isArray(issue.labels)
        ? issue.labels
            .filter((label) => typeof label === "object" && label !== null)
            .map((label) => ({ name: label.name, color: label.color }))
        : [],
      milestone:
        issue.milestone === null || issue.milestone === undefined
          ? null
          : {
              title: issue.milestone.title,
              dueOn: issue.milestone.due_on ?? null,
              url: issue.milestone.html_url ?? null,
            },
      comments: issue.comments ?? 0,
      createdAt: issue.created_at,
      updatedAt: issue.updated_at,
    }))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, MAX_ISSUES);
}

/**
 * Aggregate contributors over every non-fork repository in the organization.
 *
 * @param repos - repository projections from `loadRepos`.
 * @returns the per-login totals and the repositories that could not be read.
 */
async function loadContributors(repos) {
  const targets = repos.filter((repo) => !repo.fork);
  const byLogin = new Map();
  const failures = [];
  let index = 0;

  const worker = async () => {
    while (true) {
      const current = index++;
      if (current >= targets.length) return;
      const repo = targets[current];
      try {
        const list =
          (await ghJson([
            "api",
            `repos/${ORG}/${repo.name}/contributors?per_page=100&anon=0`,
          ])) ?? [];
        for (const contributor of Array.isArray(list) ? list : []) {
          if (contributor === null || typeof contributor.login !== "string") continue;
          const entry = byLogin.get(contributor.login) ?? {
            login: contributor.login,
            avatarUrl: contributor.avatar_url ?? null,
            url: contributor.html_url ?? `https://github.com/${contributor.login}`,
            contributions: 0,
            repos: [],
          };
          entry.contributions += Number(contributor.contributions) || 0;
          if (!entry.repos.includes(repo.name)) entry.repos.push(repo.name);
          byLogin.set(contributor.login, entry);
        }
      } catch {
        failures.push(repo.name);
      }
    }
  };

  const workers = Array.from(
    { length: Math.min(SWEEP_CONCURRENCY, targets.length) },
    () => worker(),
  );
  await Promise.all(workers);

  return {
    items: [...byLogin.values()].sort((a, b) => b.contributions - a.contributions),
    reposScanned: targets.length - failures.length,
    failures,
  };
}

/**
 * Newest releases across every non-fork repository in the organization.
 *
 * @param repos - repository projections from `loadRepos`.
 * @returns the newest releases and the repositories that could not be read.
 */
async function loadReleases(repos) {
  const targets = repos.filter((repo) => !repo.fork);
  const items = [];
  const failures = [];
  let index = 0;

  const worker = async () => {
    while (true) {
      const current = index++;
      if (current >= targets.length) return;
      const repo = targets[current];
      try {
        const list =
          (await ghJson([
            "api",
            `repos/${ORG}/${repo.name}/releases?per_page=${RELEASES_PER_REPO}`,
          ])) ?? [];
        const repoUrl = `${repo.url ?? `https://github.com/${ORG}/${repo.name}`}/releases`;
        for (const release of Array.isArray(list) ? list : []) {
          if (release === null || typeof release !== "object") continue;
          if (release.draft === true || typeof release.tag_name !== "string") continue;
          const title =
            typeof release.name === "string" && release.name.length > 0
              ? release.name
              : release.tag_name;
          items.push({
            id: `${repo.name}:${release.tag_name}`,
            tag: release.tag_name,
            title,
            url: release.html_url,
            repo: repo.name,
            repoUrl,
            body: typeof release.body === "string" ? release.body : "",
            publishedAt: release.published_at ?? release.created_at ?? null,
            prerelease: release.prerelease === true,
          });
        }
      } catch {
        failures.push(repo.name);
      }
    }
  };

  const workers = Array.from(
    { length: Math.min(SWEEP_CONCURRENCY, targets.length) },
    () => worker(),
  );
  await Promise.all(workers);

  return {
    items: items
      .sort(
        (a, b) =>
          (Date.parse(b.publishedAt ?? "") || 0) - (Date.parse(a.publishedAt ?? "") || 0) ||
          a.id.localeCompare(b.id),
      )
      .slice(0, MAX_RELEASES),
    reposScanned: targets.length - failures.length,
    failures,
  };
}

/** Unwrap a settled cache read into a value or a warning. */
function settled(result, label, warnings) {
  if (result.status === "fulfilled") {
    if (result.value.error !== undefined) {
      warnings.push(`${label}: ${result.value.error} (showing cached data)`);
    }
    return result.value.value;
  }
  warnings.push(`${label}: ${messageOf(result.reason)}`);
  return undefined;
}

/** Build the snapshot the panel renders on first paint. */
async function snapshot(force) {
  const warnings = [];
  const [orgResult, reposResult, issuesResult] = await Promise.allSettled([
    caches.org(loadOrg, force),
    caches.repos(loadRepos, force),
    caches.issues(loadIssues, force),
  ]);

  const org = settled(orgResult, "organization", warnings);
  const repos = settled(reposResult, "repositories", warnings);
  const issues = settled(issuesResult, "issues", warnings);

  if (org === undefined && repos === undefined && issues === undefined) {
    throw new Error(warnings[0] ?? "GitHub is unreachable");
  }

  const repoList = repos ?? [];
  const issueList = issues ?? [];
  const byRepo = new Map();
  for (const issue of issueList) {
    byRepo.set(issue.repo, (byRepo.get(issue.repo) ?? 0) + 1);
  }
  const reposWithIssues = byRepo.size;

  const fetchedAt = Math.max(
    ...[orgResult, reposResult, issuesResult].map((result) =>
      result.status === "fulfilled" ? result.value.at : 0,
    ),
  );

  return {
    ok: warnings.length === 0,
    org: org ?? { login: ORG, name: ORG, url: `https://github.com/${ORG}` },
    stars: {
      total: repoList.reduce((total, repo) => total + repo.stars, 0),
      forks: repoList.reduce((total, repo) => total + repo.forks, 0),
      repoCount: repoList.length,
      top: [...repoList]
        .sort((a, b) => b.stars - a.stars)
        .slice(0, 8)
        .map(({ name, url, stars, language, archived, fork }) => ({
          name,
          url,
          stars,
          language,
          archived,
          fork,
        })),
    },
    issues: {
      total: issueList.length,
      repos: reposWithIssues,
      truncated: issueList.length >= MAX_ISSUES,
      items: issueList,
      byRepo: [...byRepo.entries()]
        .map(([repo, count]) => ({ repo, count }))
        .sort((a, b) => b.count - a.count || a.repo.localeCompare(b.repo)),
    },
    fetchedAt,
    warnings,
  };
}

/** Build the contributor answer. */
async function contributors(force) {
  const repos = await caches.repos(loadRepos, force);
  const result = await caches.contributors(
    () => loadContributors(repos.value ?? []),
    force,
  );
  const warnings = [];
  if (result.error !== undefined) {
    warnings.push(`${result.error} (showing cached data)`);
  }
  const data = result.value ?? { items: [], reposScanned: 0, failures: [] };
  return {
    ok: data.failures.length === 0 && warnings.length === 0,
    total: data.items.length,
    items: data.items,
    reposScanned: data.reposScanned,
    failures: data.failures,
    fetchedAt: result.at,
    warnings,
  };
}

/** Build the latest-releases answer. */
async function releases(force) {
  const repos = await caches.repos(loadRepos, force);
  const result = await caches.releases(
    () => loadReleases(repos.value ?? []),
    force,
  );
  const warnings = [];
  if (result.error !== undefined) {
    warnings.push(`${result.error} (showing cached data)`);
  }
  const data = result.value ?? { items: [], reposScanned: 0, failures: [] };
  return {
    ok: data.failures.length === 0 && warnings.length === 0,
    total: data.items.length,
    items: data.items,
    reposScanned: data.reposScanned,
    failures: data.failures,
    fetchedAt: result.at,
    warnings,
  };
}

/** One JSON response the browser can cache-control itself. */
function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

/** Read the refresh flag of one route request. */
function wantsRefresh(request) {
  return new URL(request.url).searchParams.get("refresh") === "1";
}

/** Register both exact Fetch routes on the shared /api bridge. */
export function apply(ctx) {
  ctx.inject(["connection"], (scope) => {
    const routes = [
      {
        path: "/api/codando-monitor/snapshot",
        load: (force) => snapshot(force),
      },
      {
        path: "/api/codando-monitor/contributors",
        load: (force) => contributors(force),
      },
      {
        path: "/api/codando-monitor/releases",
        load: (force) => releases(force),
      },
    ];

    for (const route of routes) {
      scope.effect(
        () =>
          scope.connection.fetch.register({
            path: route.path,
            methods: ["GET"],
            requestBody: "buffered",
            fetch: async (request) => {
              try {
                return json(await route.load(wantsRefresh(request)));
              } catch (error) {
                return json({ ok: false, error: messageOf(error) }, 503);
              }
            },
          }),
        `codando-monitor: ${route.path}`,
      );
    }
  });
}

/** Preserve a readable diagnostic for any thrown value. */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}
