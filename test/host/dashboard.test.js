import assert from "node:assert/strict";
import test from "node:test";
import { MAX_ISSUES } from "../../lib/config.js";
import {
  projectActivity,
  projectContributors,
  projectReleases,
  projectSnapshot,
} from "../../lib/domain/dashboard.js";

const org = {
  login: "CodandoTV",
  name: "CodandoTV",
  url: "https://github.com/CodandoTV",
};

const repos = [
  { name: "alpha", url: "https://github.com/CodandoTV/alpha", stars: 10, forks: 2, language: "JS", archived: false, fork: false },
  { name: "beta", url: "https://github.com/CodandoTV/beta", stars: 30, forks: 1, language: null, archived: true, fork: true },
  { name: "gamma", url: "https://github.com/CodandoTV/gamma", stars: 5, forks: 0, language: "Go", archived: false, fork: false },
];

const issues = [
  { repo: "CodandoTV/alpha" },
  { repo: "CodandoTV/alpha" },
  { repo: "CodandoTV/beta" },
];

test("projectSnapshot sums stars and orders the top repositories by stars", () => {
  const snapshot = projectSnapshot({ org, repos, issues, fetchedAt: 123, warnings: [] });

  assert.equal(snapshot.ok, true);
  assert.deepEqual(snapshot.org, org);
  assert.equal(snapshot.stars.total, 45);
  assert.equal(snapshot.stars.forks, 3);
  assert.equal(snapshot.stars.repoCount, 3);
  assert.deepEqual(snapshot.stars.top, [
    { name: "beta", url: "https://github.com/CodandoTV/beta", stars: 30, language: null, archived: true, fork: true },
    { name: "alpha", url: "https://github.com/CodandoTV/alpha", stars: 10, language: "JS", archived: false, fork: false },
    { name: "gamma", url: "https://github.com/CodandoTV/gamma", stars: 5, language: "Go", archived: false, fork: false },
  ]);
  assert.equal(snapshot.issues.total, 3);
  assert.equal(snapshot.issues.repos, 2);
  assert.equal(snapshot.issues.truncated, false);
  assert.deepEqual(snapshot.issues.items, issues);
  assert.deepEqual(snapshot.issues.byRepo, [
    { repo: "CodandoTV/alpha", count: 2 },
    { repo: "CodandoTV/beta", count: 1 },
  ]);
  assert.equal(snapshot.fetchedAt, 123);
  assert.deepEqual(snapshot.warnings, []);
});

test("projectSnapshot falls back to an empty org view and reports warnings", () => {
  const snapshot = projectSnapshot({
    org: undefined,
    repos: undefined,
    issues: undefined,
    fetchedAt: 0,
    warnings: ["issues: boom"],
  });

  assert.equal(snapshot.ok, false);
  assert.deepEqual(snapshot.org, {
    login: "CodandoTV",
    name: "CodandoTV",
    url: "https://github.com/CodandoTV",
  });
  assert.deepEqual(snapshot.stars, { total: 0, forks: 0, repoCount: 0, top: [] });
  assert.deepEqual(snapshot.issues, {
    total: 0,
    repos: 0,
    truncated: false,
    items: [],
    byRepo: [],
  });
  assert.equal(snapshot.pullRequests, null);
  assert.deepEqual(snapshot.warnings, ["issues: boom"]);
});

test("projectSnapshot flags truncation at the host issue cap", () => {
  const capped = Array.from({ length: MAX_ISSUES }, () => ({ repo: "CodandoTV/alpha" }));
  const snapshot = projectSnapshot({ org, repos: [], issues: capped, fetchedAt: 1, warnings: [] });

  assert.equal(snapshot.issues.total, MAX_ISSUES);
  assert.equal(snapshot.issues.truncated, true);
  assert.deepEqual(snapshot.issues.byRepo, [{ repo: "CodandoTV/alpha", count: MAX_ISSUES }]);
});

const humanPull = {
  number: 12,
  title: "Add xskills",
  url: "https://github.com/CodandoTV/awesome/pull/12",
  repo: "awesome",
  repoUrl: "https://github.com/CodandoTV/awesome",
  author: "lleqsnoom",
  authorUrl: "https://github.com/lleqsnoom",
  avatarUrl: null,
  bot: false,
  draft: false,
  approved: false,
  changesRequested: false,
  createdAt: "2026-07-19T18:18:50Z",
  updatedAt: "2026-07-19T18:18:50Z",
};

const pullRequests = {
  items: [
    {
      ...humanPull,
      number: 8,
      title: "Add codex-profiles",
      url: "https://github.com/CodandoTV/awesome/pull/8",
      author: "Ducksss",
      authorUrl: "https://github.com/Ducksss",
      approved: true,
      createdAt: "2026-05-18T11:13:54Z",
    },
    { ...humanPull, number: 9, title: "Draft proposal", draft: true },
    {
      ...humanPull,
      number: 10,
      title: "chore(deps): update gradle",
      author: "renovate",
      authorUrl: "https://github.com/apps/renovate",
      bot: true,
    },
    humanPull,
    {
      ...humanPull,
      number: 75,
      title: "[iOS] Add ProgressBar component",
      url: "https://github.com/CodandoTV/CraftD/pull/75",
      repo: "CraftD",
      repoUrl: "https://github.com/CodandoTV/CraftD",
      author: "pnalvarez",
      authorUrl: "https://github.com/pnalvarez",
      changesRequested: true,
      createdAt: "2025-11-18T14:34:31Z",
    },
  ],
  truncated: false,
  limit: 100,
};

test("projectSnapshot queues unapproved human pull requests oldest first", () => {
  const snapshot = projectSnapshot({
    org,
    repos: [],
    issues: [],
    pullRequests,
    fetchedAt: 5,
    warnings: [],
  });

  assert.equal(snapshot.pullRequests.total, 4);
  assert.equal(snapshot.pullRequests.awaiting, 2);
  assert.equal(snapshot.pullRequests.truncated, false);
  assert.equal(snapshot.pullRequests.limit, 100);
  assert.deepEqual(
    snapshot.pullRequests.items.map((pr) => pr.number),
    [75, 12],
  );
  assert.deepEqual(snapshot.pullRequests.items[0], {
    number: 75,
    title: "[iOS] Add ProgressBar component",
    url: "https://github.com/CodandoTV/CraftD/pull/75",
    repo: "CraftD",
    repoUrl: "https://github.com/CodandoTV/CraftD",
    author: "pnalvarez",
    authorUrl: "https://github.com/pnalvarez",
    avatarUrl: null,
    createdAt: "2025-11-18T14:34:31Z",
    updatedAt: "2026-07-19T18:18:50Z",
    changesRequested: true,
  });
});

test("projectSnapshot keeps the pull-request cap note", () => {
  const snapshot = projectSnapshot({
    org,
    repos: [],
    issues: [],
    pullRequests: { items: [], truncated: true, limit: 100 },
    fetchedAt: 1,
    warnings: [],
  });

  assert.deepEqual(snapshot.pullRequests, {
    total: 0,
    awaiting: 0,
    items: [],
    truncated: true,
    limit: 100,
  });
});

test("projectContributors mirrors failures and warnings into ok", () => {
  const ok = projectContributors({
    items: [{ login: "ada" }],
    reposScanned: 2,
    failures: [],
    fetchedAt: 9,
    warnings: [],
  });
  assert.deepEqual(ok, {
    ok: true,
    total: 1,
    items: [{ login: "ada" }],
    reposScanned: 2,
    failures: [],
    fetchedAt: 9,
    warnings: [],
  });

  assert.equal(
    projectContributors({ items: [], reposScanned: 0, failures: ["alpha"], fetchedAt: 1, warnings: [] }).ok,
    false,
  );
  assert.equal(
    projectContributors({ items: [], reposScanned: 0, failures: [], fetchedAt: 1, warnings: ["cached"] }).ok,
    false,
  );
});

test("projectReleases mirrors failures and warnings into ok", () => {
  const ok = projectReleases({
    items: [{ id: "alpha:v1" }],
    reposScanned: 1,
    failures: [],
    fetchedAt: 7,
    warnings: [],
  });
  assert.deepEqual(ok, {
    ok: true,
    total: 1,
    items: [{ id: "alpha:v1" }],
    reposScanned: 1,
    failures: [],
    fetchedAt: 7,
    warnings: [],
  });

  assert.equal(
    projectReleases({ items: [], reposScanned: 0, failures: ["alpha"], fetchedAt: 1, warnings: [] }).ok,
    false,
  );
  assert.equal(
    projectReleases({ items: [], reposScanned: 0, failures: [], fetchedAt: 1, warnings: ["cached"] }).ok,
    false,
  );
});

test("projectActivity carries the window and mirrors warnings into ok", () => {
  const ok = projectActivity({
    items: [{ sha: "abc", repo: "alpha", message: "feat: ship it" }],
    windowDays: 7,
    fetchedAt: 11,
    warnings: [],
  });
  assert.deepEqual(ok, {
    ok: true,
    total: 1,
    items: [{ sha: "abc", repo: "alpha", message: "feat: ship it" }],
    windowDays: 7,
    fetchedAt: 11,
    warnings: [],
  });

  assert.equal(
    projectActivity({ items: [], windowDays: 7, fetchedAt: 1, warnings: ["cached"] }).ok,
    false,
  );
});
