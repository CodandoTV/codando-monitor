/**
 * Pure projections from normalized GitHub data to the JSON the panel renders.
 *
 * These functions do no I/O, read no cache, and know nothing about `gh`; the
 * service layer hands them settled values and their warnings.
 */
import { MAX_ISSUES, ORG } from "../config.js";

/** Sum the stars and forks, and pick the repositories shown in the side card. */
function projectStars(repos) {
  return {
    total: repos.reduce((total, repo) => total + repo.stars, 0),
    forks: repos.reduce((total, repo) => total + repo.forks, 0),
    repoCount: repos.length,
    top: [...repos]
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
  };
}

/** Count issues per repository and order the filter options by volume. */
function projectIssueCounts(issues) {
  const byRepo = new Map();
  for (const issue of issues) {
    byRepo.set(issue.repo, (byRepo.get(issue.repo) ?? 0) + 1);
  }
  return [...byRepo.entries()]
    .map(([repo, count]) => ({ repo, count }))
    .sort((a, b) => b.count - a.count || a.repo.localeCompare(b.repo));
}

/** The display fields of one pull request awaiting review. */
function projectPullRequest(pr) {
  return {
    number: pr.number,
    title: pr.title,
    url: pr.url,
    repo: pr.repo,
    repoUrl: pr.repoUrl,
    author: pr.author,
    authorUrl: pr.authorUrl,
    avatarUrl: pr.avatarUrl,
    createdAt: pr.createdAt,
    updatedAt: pr.updatedAt,
    changesRequested: pr.changesRequested === true,
  };
}

/**
 * Keep the human, non-draft pull requests that have no current approval,
 * oldest first so the queue surfaces what has waited longest.
 *
 * @param pullRequests - the normalized read, or undefined when it failed.
 * @returns the queue and its totals, or null when no read is available.
 */
function projectPullRequests(pullRequests) {
  if (pullRequests === undefined) return null;
  const human = (pullRequests.items ?? []).filter((pr) => pr.bot !== true);
  const awaiting = human
    .filter((pr) => pr.draft !== true && pr.approved !== true)
    .sort(
      (a, b) =>
        (Date.parse(a.createdAt ?? "") || 0) - (Date.parse(b.createdAt ?? "") || 0) ||
        `${a.repo}#${a.number}`.localeCompare(`${b.repo}#${b.number}`),
    )
    .map(projectPullRequest);

  return {
    total: human.length,
    awaiting: awaiting.length,
    items: awaiting,
    truncated: pullRequests.truncated === true,
    limit: pullRequests.limit,
  };
}

/** Build the snapshot the panel renders on first paint. */
export function projectSnapshot({
  org,
  repos,
  issues,
  pullRequests,
  fetchedAt,
  warnings,
}) {
  const repoList = repos ?? [];
  const issueList = issues ?? [];
  const byRepo = projectIssueCounts(issueList);

  return {
    ok: warnings.length === 0,
    org: org ?? { login: ORG, name: ORG, url: `https://github.com/${ORG}` },
    stars: projectStars(repoList),
    issues: {
      total: issueList.length,
      repos: byRepo.length,
      truncated: issueList.length >= MAX_ISSUES,
      items: issueList,
      byRepo,
    },
    pullRequests: projectPullRequests(pullRequests),
    fetchedAt,
    warnings,
  };
}

/** Build the contributor answer. */
export function projectContributors({
  items,
  reposScanned,
  failures,
  fetchedAt,
  warnings,
}) {
  return {
    ok: failures.length === 0 && warnings.length === 0,
    total: items.length,
    items,
    reposScanned,
    failures,
    fetchedAt,
    warnings,
  };
}

/** Build the latest-releases answer. */
export function projectReleases({
  items,
  reposScanned,
  failures,
  fetchedAt,
  warnings,
}) {
  return {
    ok: failures.length === 0 && warnings.length === 0,
    total: items.length,
    items,
    reposScanned,
    failures,
    fetchedAt,
    warnings,
  };
}

/** Build the recent-code-changes answer the message generator reads. */
export function projectActivity({ items, windowDays, fetchedAt, warnings }) {
  return {
    ok: warnings.length === 0,
    total: items.length,
    items,
    windowDays,
    fetchedAt,
    warnings,
  };
}
