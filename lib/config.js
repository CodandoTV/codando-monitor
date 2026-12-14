/**
 * CodandoTV monitor — Host configuration.
 *
 * Every tunable of the GitHub reads lives here so the data, domain, and service
 * modules only express behavior.
 */

/** The GitHub organization this build of the plugin watches. */
export const ORG = "CodandoTV";

/** Cache lifetimes: cheap reads refresh often, the sweeps rarely. */
export const TTL = {
  org: 30 * 60_000,
  repos: 5 * 60_000,
  issues: 3 * 60_000,
  pullRequests: 3 * 60_000,
  contributors: 30 * 60_000,
  releases: 10 * 60_000,
  activity: 5 * 60_000,
};

/** Independent ceilings for one `gh` run. */
export const GH_TIMEOUT_MS = 45_000;
export const GH_MAX_BUFFER = 32 * 1024 * 1024;

/** How many repository lists one sweep reads at once. */
export const SWEEP_CONCURRENCY = 6;

/** Safety cap on the issue list carried to the browser. */
export const MAX_ISSUES = 1000;

/**
 * One GraphQL search page of open pull requests. The cap is disclosed in the
 * panel when the organization has more open pull requests than this.
 */
export const MAX_PULL_REQUESTS = 100;

/** How many releases are fetched per repository, and carried to the browser. */
export const RELEASES_PER_REPO = 30;
export const MAX_RELEASES = 30;

/** Window and cap for the organization-wide recent-commit search. */
export const ACTIVITY_WINDOW_DAYS = 7;
export const MAX_COMMITS = 50;
