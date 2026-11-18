/** Open issues grouped by milestone, with a repository filter. */
import { h, useState } from "../react.js";
import { GROUP_PAGE } from "../config.js";
import { count, plural, shortRepo } from "../domain/format.js";
import {
  filterIssuesByRepo,
  groupIssuesByMilestone,
  issueCounts,
  issuesTarget,
} from "../domain/issues.js";
import { BUTTON, CARD, LINK, MUTED, SELECT } from "./theme.js";
import { ErrorBanner, SectionHeading } from "./primitives.js";
import { IssueRow } from "./IssueRow.js";

export function IssuesCard({ state, t, org }) {
  const [showAll, setShowAll] = useState(false);
  const [repo, setRepo] = useState("all");
  const data = state.data;
  const issues = data?.issues;
  const all = issues?.items ?? [];
  const repos = issues?.byRepo ?? [];
  const filtered = filterIssuesByRepo(all, repo);
  const groups = groupIssuesByMilestone(filtered);
  const { truncated } = issueCounts(groups, filtered.length);
  const target = issuesTarget(org, repo);

  return h(
    "section",
    { style: CARD },
    h(SectionHeading, {
      title: t("issues.title"),
      detail:
        issues === undefined
          ? undefined
          : repo === "all"
            ? plural(t, "issues.count", all.length, { n: count(all.length) })
            : t("issues.filteredCount", { shown: count(filtered.length), total: count(all.length) }),
      action:
        issues === undefined
          ? undefined
          : h(
              "a",
              { href: target, target: "_blank", rel: "noreferrer", style: LINK },
              t("issues.viewAll")
            ),
    }),
    repos.length > 0
      ? h(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 8, margin: "2px 0 4px" } },
          h(
            "label",
            { style: { ...MUTED, fontSize: 11.5 }, htmlFor: "codando-monitor-repo" },
            t("issues.filter")
          ),
          h(
            "select",
            {
              id: "codando-monitor-repo",
              value: repo,
              onChange: (event) => {
                setRepo(event.target.value);
                setShowAll(false);
              },
              style: SELECT,
            },
            h("option", { value: "all" }, t("issues.filter.all", { n: all.length })),
            repos.map((entry) =>
              h(
                "option",
                { key: entry.repo, value: entry.repo },
                `${shortRepo(entry.repo)} (${entry.count})`
              )
            )
          )
        )
      : null,
    state.status === "error" ? h(ErrorBanner, { t, error: state.error }) : null,
    filtered.length === 0
      ? state.status === "error"
        ? null
        : h(
            "div",
            { style: { ...MUTED, fontSize: 12.5, padding: "8px 0" } },
            state.status === "loading"
              ? t("state.loading")
              : repo === "all"
                ? t("issues.empty")
                : t("issues.emptyRepo")
          )
      : groups.map((group, index) => {
          const rows = showAll ? group.items : group.items.slice(0, GROUP_PAGE);
          return h(
            "div",
            { key: group.title ?? "__none", style: { marginTop: index === 0 ? 6 : 14 } },
            h(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "baseline",
                  gap: 8,
                  flexWrap: "wrap",
                  padding: "5px 8px",
                  borderRadius: 6,
                  background: "color-mix(in srgb, currentColor 4%, transparent)",
                },
              },
              h(
                "span",
                { style: { fontWeight: 650, fontSize: 12.5 } },
                group.title ?? t("issues.noMilestone")
              ),
              h(
                "span",
                { style: { ...MUTED, fontSize: 11.5 } },
                plural(t, "issues.groupCount", group.items.length)
              ),
              group.dueOn === null
                ? null
                : h(
                    "span",
                    { style: { ...MUTED, fontSize: 11.5 } },
                    t("issues.due", { date: new Date(group.dueOn).toLocaleDateString() })
                  ),
              rows.length < group.items.length
                ? h(
                    "span",
                    { style: { marginLeft: "auto", ...MUTED, fontSize: 11.5 } },
                    t("issues.showingSome", { shown: rows.length, total: group.items.length })
                  )
                : null
            ),
            rows.map((issue) => h(IssueRow, { key: issue.url, issue, t }))
          );
        }),
    (showAll ? filtered.length > GROUP_PAGE : truncated)
      ? h(
          "button",
          {
            type: "button",
            onClick: () => setShowAll((value) => !value),
            style: { ...BUTTON, marginTop: 12 },
          },
          showAll ? t("action.showLess") : t("action.showAll", { n: filtered.length })
        )
      : null,
    issues?.truncated === true
      ? h(
          "div",
          { style: { ...MUTED, fontSize: 11.5, marginTop: 10 } },
          t("issues.truncated", { n: count(issues.total) })
        )
      : null
  );
}
