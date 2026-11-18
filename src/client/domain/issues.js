/** Issue filtering, milestone grouping, and count derivations for the feed. */
import { GROUP_PAGE } from "../config.js";

/** Apply the repository selector. */
export function filterIssuesByRepo(issues, repo) {
  return repo === "all" ? issues : issues.filter((issue) => issue.repo === repo);
}

/**
 * Group open issues by milestone title, sorted numerically, with the
 * no-milestone group last. The first non-null due date of a group wins.
 */
export function groupIssuesByMilestone(issues) {
  const groups = [];
  const byMilestone = new Map();
  for (const issue of issues) {
    const title = issue.milestone?.title ?? null;
    const key = title ?? "";
    let group = byMilestone.get(key);
    if (group === undefined) {
      group = { title, dueOn: issue.milestone?.dueOn ?? null, items: [] };
      byMilestone.set(key, group);
      groups.push(group);
    }
    if (group.dueOn === null && issue.milestone?.dueOn !== null && issue.milestone?.dueOn !== undefined) {
      group.dueOn = issue.milestone.dueOn;
    }
    group.items.push(issue);
  }
  groups.sort((a, b) =>
    a.title === null ? 1 : b.title === null ? -1 : a.title.localeCompare(b.title, undefined, { numeric: true })
  );
  return groups;
}

/** How many rows the collapsed feed shows, and whether a show-all is needed. */
export function issueCounts(groups, total, pageSize = GROUP_PAGE) {
  const shown = groups.reduce(
    (sum, group) => sum + Math.min(group.items.length, pageSize),
    0,
  );
  return { shown, truncated: total > shown };
}

/** The GitHub issue list the heading links to for the current filter. */
export function issuesTarget(org, repo) {
  return repo === "all"
    ? `https://github.com/orgs/${org}/issues`
    : `https://github.com/${repo}/issues`;
}
