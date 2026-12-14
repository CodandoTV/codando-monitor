import assert from "node:assert/strict";
import test from "node:test";
import { count, plural, shortRepo, timeAgo } from "../../src/client/domain/format.js";
import {
  filterIssuesByRepo,
  groupIssuesByMilestone,
  issueCounts,
  issuesTarget,
} from "../../src/client/domain/issues.js";
import { noteLines } from "../../src/client/domain/notes.js";
import { pullsTarget } from "../../src/client/domain/pulls.js";
import { clampRatio, SPLIT_DEFAULT } from "../../src/client/domain/split.js";

const issues = [
  { repo: "CodandoTV/a", milestone: { title: "2.1.0v", dueOn: "2026-02-01" } },
  { repo: "CodandoTV/a", milestone: { title: "1.1.0v", dueOn: "2026-01-01" } },
  { repo: "CodandoTV/b", milestone: null },
  { repo: "CodandoTV/a", milestone: { title: "1.1.0v", dueOn: null } },
];

test("filterIssuesByRepo keeps the full list for all and matches a repository otherwise", () => {
  assert.equal(filterIssuesByRepo(issues, "all"), issues);
  assert.deepEqual(filterIssuesByRepo(issues, "CodandoTV/a"), [
    issues[0],
    issues[1],
    issues[3],
  ]);
  assert.deepEqual(filterIssuesByRepo(issues, "CodandoTV/missing"), []);
});

test("groupIssuesByMilestone sorts numerically, keeps due dates, and puts no milestone last", () => {
  const groups = groupIssuesByMilestone(issues);

  assert.deepEqual(groups.map((group) => group.title), ["1.1.0v", "2.1.0v", null]);
  assert.equal(groups[0].items.length, 2);
  assert.equal(groups[0].dueOn, "2026-01-01");
  assert.equal(groups[1].dueOn, "2026-02-01");
  assert.equal(groups[2].dueOn, null);
  assert.equal(groups[2].items[0], issues[2]);
});

test("issueCounts applies the group page size and reports truncation", () => {
  const groups = [
    { items: Array.from({ length: 20 }, () => ({})) },
    { items: Array.from({ length: 5 }, () => ({})) },
  ];

  assert.deepEqual(issueCounts(groups, 25), { shown: 17, truncated: true });
  assert.deepEqual(issueCounts(groups, 25, 30), { shown: 25, truncated: false });
  assert.deepEqual(issueCounts([], 0), { shown: 0, truncated: false });
});

test("issuesTarget points at the organization or the filtered repository", () => {
  assert.equal(issuesTarget("CodandoTV", "all"), "https://github.com/orgs/CodandoTV/issues");
  assert.equal(issuesTarget("CodandoTV", "CodandoTV/alpha"), "https://github.com/CodandoTV/alpha/issues");
});

test("pullsTarget points at the organization-wide open pull-request search", () => {
  assert.equal(
    pullsTarget("CodandoTV"),
    "https://github.com/search?q=org%3ACodandoTV%20is%3Apr%20is%3Aopen&type=pullrequests",
  );
});

test("clampRatio keeps both cards above their minimum and falls back when impossible", () => {
  assert.equal(clampRatio(0.5, Number.NaN), SPLIT_DEFAULT);
  assert.equal(clampRatio(0.5, 0), SPLIT_DEFAULT);

  const lower = 340 / 1200;
  const upper = 1 - 314 / 1200;
  assert.equal(clampRatio(0, 1200), lower);
  assert.equal(clampRatio(1, 1200), upper);
  assert.equal(clampRatio(0.5, 1200), 0.5);

  assert.ok(340 / 500 > 1 - 314 / 500);
  assert.equal(clampRatio(0.5, 500), SPLIT_DEFAULT);
});

test("noteLines strips markdown structure and keeps plain text", () => {
  assert.deepEqual(
    noteLines("## Title\r\n- item **bold** [link](https://example.com)\r\n![alt](img.png)\r\n`code`"),
    ["Title", "• item bold link", "alt", "code"],
  );
  assert.deepEqual(noteLines(null), [""]);
  assert.deepEqual(noteLines(undefined), [""]);
  assert.deepEqual(noteLines("__strong__"), ["strong"]);
});

test("count formats numbers and elides unknown values", () => {
  assert.equal(count(0), "0");
  assert.equal(count(12), "12");
  assert.equal(count(undefined), "…");
  assert.equal(count("12"), "…");
});

test("plural picks the one/other dictionary key and forwards the count", () => {
  const t = (key, params) => `${key}:${JSON.stringify(params)}`;
  assert.equal(plural(t, "issues.count", 1), 'issues.count.one:{"n":1}');
  assert.equal(plural(t, "issues.count", 2), 'issues.count.other:{"n":2}');
  assert.equal(plural(t, "issues.count", 2, { n: "2" }), 'issues.count.other:{"n":"2"}');
});

test("shortRepo keeps only the repository segment", () => {
  assert.equal(shortRepo("CodandoTV/alpha"), "alpha");
  assert.equal(shortRepo("alpha"), "alpha");
  assert.equal(shortRepo("CodandoTV/group/alpha"), "alpha");
});

test("timeAgo uses the documented thresholds against a fixed clock", () => {
  const now = Date.parse("2026-01-01T00:00:00Z");
  const t = (key, params) => (params === undefined ? key : `${key}:${params.n}`);
  const ago = (seconds) => timeAgo(new Date(now - seconds * 1000).toISOString(), t, now);

  assert.equal(ago(1), "time.now");
  assert.equal(ago(90), "time.minutes:1");
  assert.equal(ago(2 * 60 * 60), "time.hours:2");
  assert.equal(ago(2 * 24 * 60 * 60), "time.days:2");
  assert.equal(ago(60 * 24 * 60 * 60), "time.months:2");
  assert.equal(ago(395 * 24 * 60 * 60), "time.years:1");
});
