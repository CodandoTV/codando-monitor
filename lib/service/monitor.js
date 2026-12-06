/**
 * The monitor service.
 *
 * Owns the process-wide caches and the failure policy: settle each read,
 * collect warnings, fall back to stale data, and hand settled values to the
 * pure domain projections. Routes only see ready-to-serialize answers.
 */
import { ACTIVITY_WINDOW_DAYS, TTL } from "../config.js";
import { messageOf } from "../errors.js";
import { createCache } from "../data/cache.js";
import {
  loadActivity,
  loadContributors,
  loadIssues,
  loadOrg,
  loadReleases,
  loadRepos,
} from "../data/github.js";
import {
  projectActivity,
  projectContributors,
  projectReleases,
  projectSnapshot,
} from "../domain/dashboard.js";

/** Caches for the routes, so a reload and a retry share one sweep. */
const caches = {
  org: createCache(TTL.org),
  repos: createCache(TTL.repos),
  issues: createCache(TTL.issues),
  contributors: createCache(TTL.contributors),
  releases: createCache(TTL.releases),
  activity: createCache(TTL.activity),
};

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
export async function snapshot(force) {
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

  const fetchedAt = Math.max(
    ...[orgResult, reposResult, issuesResult].map((result) =>
      result.status === "fulfilled" ? result.value.at : 0,
    ),
  );

  return projectSnapshot({ org, repos, issues, fetchedAt, warnings });
}

/** Build the contributor answer. */
export async function contributors(force) {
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
  return projectContributors({ ...data, fetchedAt: result.at, warnings });
}

/** Build the latest-releases answer. */
export async function releases(force) {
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
  return projectReleases({ ...data, fetchedAt: result.at, warnings });
}

/** Build the recent-code-changes answer. */
export async function activity(force) {
  const result = await caches.activity(loadActivity, force);
  const warnings = [];
  if (result.error !== undefined) {
    warnings.push(`${result.error} (showing cached data)`);
  }
  const data = result.value ?? { items: [], windowDays: ACTIVITY_WINDOW_DAYS };
  return projectActivity({ ...data, fetchedAt: result.at, warnings });
}
