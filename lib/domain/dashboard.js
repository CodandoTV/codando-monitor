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

/** Build the snapshot the panel renders on first paint. */
export function projectSnapshot({ org, repos, issues, fetchedAt, warnings }) {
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
