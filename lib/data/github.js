/**
 * Normalized GitHub reads.
 *
 * Every function here returns plain panel-ready values and never knows about
 * caches, routes, or warnings; those belong to the service layer.
 */
import {
  ACTIVITY_WINDOW_DAYS,
  MAX_COMMITS,
  MAX_ISSUES,
  MAX_PULL_REQUESTS,
  MAX_RELEASES,
  ORG,
  RELEASES_PER_REPO,
  SWEEP_CONCURRENCY,
} from "../config.js";
import { ghJson, ghPages } from "./gh.js";

/** The organization profile the panel header shows. */
export async function loadOrg() {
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
export async function loadRepos() {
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
export async function loadIssues() {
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
 * One search page carries every open pull request, its author type (so bot
 * accounts such as Renovate can be excluded), and its review counts. Search
 * returns pull requests only because the query carries `is:pr`.
 */
const PULL_REQUESTS_QUERY = `
query($searchQuery: String!) {
  search(query: $searchQuery, type: ISSUE, first: ${MAX_PULL_REQUESTS}) {
    issueCount
    nodes {
      ... on PullRequest {
        number
        title
        url
        isDraft
        createdAt
        updatedAt
        author {
          __typename
          login
          avatarUrl
          url
        }
        repository {
          name
          url
        }
        approved: reviews(states: [APPROVED], first: 1) {
          totalCount
        }
        changesRequested: reviews(states: [CHANGES_REQUESTED], first: 1) {
          totalCount
        }
      }
    }
  }
}`;

/**
 * Every open pull request in the organization with its review state. Bot
 * accounts and drafts stay in the list; the domain projection decides what is
 * awaiting a review.
 *
 * @returns the normalized pull requests and whether the search page was capped.
 */
export async function loadPullRequests() {
  const answer = await ghJson([
    "api",
    "graphql",
    "-f",
    `query=${PULL_REQUESTS_QUERY}`,
    "-f",
    `searchQuery=org:${ORG} is:pr is:open`,
  ]);
  const search = answer?.data?.search ?? {};
  const nodes = Array.isArray(search.nodes) ? search.nodes : [];
  const items = [];

  for (const node of nodes) {
    if (node === null || typeof node !== "object") continue;
    if (typeof node.number !== "number" || typeof node.url !== "string") continue;
    const author = node.author ?? {};
    const login = typeof author.login === "string" ? author.login : "ghost";
    const approvedCount = Number(node.approved?.totalCount) || 0;
    const changesRequested = (Number(node.changesRequested?.totalCount) || 0) > 0;
    items.push({
      number: node.number,
      title:
        typeof node.title === "string" && node.title.length > 0
          ? node.title
          : `#${node.number}`,
      url: node.url,
      repo: node.repository?.name ?? "",
      repoUrl: node.repository?.url ?? null,
      author: login,
      authorUrl: typeof author.url === "string" ? author.url : null,
      avatarUrl: typeof author.avatarUrl === "string" ? author.avatarUrl : null,
      // GraphQL exposes bot accounts (Renovate, Dependabot, …) as type `Bot`
      // with a suffix-free login, so the login alone cannot identify them.
      bot: author.__typename === "Bot" || login.endsWith("[bot]"),
      draft: node.isDraft === true,
      // An approval followed by a changes-requested review no longer approves.
      approved: approvedCount > 0 && !changesRequested,
      changesRequested,
      createdAt: node.createdAt ?? null,
      updatedAt: node.updatedAt ?? null,
    });
  }

  return {
    items,
    truncated: (Number(search.issueCount) || 0) > nodes.length,
    limit: MAX_PULL_REQUESTS,
  };
}

/**
 * Visit every repository with a bounded worker pool and name the ones that
 * failed. The caller decides what each visit reads and aggregates.
 *
 * @param targets - repository projections to visit.
 * @param visit - one repository read.
 * @returns the names of the repositories whose visit threw.
 */
async function sweep(targets, visit) {
  const failures = [];
  let index = 0;

  const worker = async () => {
    while (true) {
      const current = index++;
      if (current >= targets.length) return;
      const repo = targets[current];
      try {
        await visit(repo);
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

  return failures;
}

/**
 * Aggregate contributors over every non-fork repository in the organization.
 *
 * @param repos - repository projections from `loadRepos`.
 * @returns the per-login totals and the repositories that could not be read.
 */
export async function loadContributors(repos) {
  const targets = repos.filter((repo) => !repo.fork);
  const byLogin = new Map();

  const failures = await sweep(targets, async (repo) => {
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
  });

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
export async function loadReleases(repos) {
  const targets = repos.filter((repo) => !repo.fork);
  const items = [];

  const failures = await sweep(targets, async (repo) => {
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
        language: repo.language ?? null,
        body: typeof release.body === "string" ? release.body : "",
        publishedAt: release.published_at ?? release.created_at ?? null,
        prerelease: release.prerelease === true,
      });
    }
  });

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

/**
 * Commits pushed to any repository in the organization during the activity
 * window. GitHub's commit search answers the whole organization in one request,
 * so this read does not sweep repositories; merge commits are dropped because
 * their pull-request titles arrive as their own commits.
 *
 * @returns the newest commits and the window they cover.
 */
export async function loadActivity() {
  const since = new Date(Date.now() - ACTIVITY_WINDOW_DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const query = encodeURIComponent(
    `org:${ORG} committer-date:>=${since}`,
  );
  const answer = await ghJson([
    "api",
    `search/commits?q=${query}&sort=committer-date&order=desc&per_page=${MAX_COMMITS}`,
  ]);
  const rows = Array.isArray(answer?.items) ? answer.items : [];
  const items = [];

  for (const row of rows) {
    if (row === null || typeof row !== "object") continue;
    const repo = row.repository?.name;
    const message = String(row.commit?.message ?? "")
      .split("\n")[0]
      .trim();
    if (typeof repo !== "string" || repo === "" || message === "") continue;
    if (message.startsWith("Merge ")) continue;
    items.push({
      sha: row.sha,
      message,
      repo,
      repoUrl: row.repository?.html_url ?? `https://github.com/${ORG}/${repo}`,
      url: row.html_url ?? null,
      author: row.author?.login ?? row.commit?.author?.name ?? null,
      committedAt: row.commit?.committer?.date ?? row.commit?.author?.date ?? null,
    });
  }

  return {
    items: items
      .sort(
        (a, b) =>
          (Date.parse(b.committedAt ?? "") || 0) - (Date.parse(a.committedAt ?? "") || 0) ||
          String(a.sha).localeCompare(String(b.sha)),
      )
      .slice(0, MAX_COMMITS),
    windowDays: ACTIVITY_WINDOW_DAYS,
  };
}
