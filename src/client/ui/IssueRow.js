/** One open-issue row: title, repository, author, age, comments, labels. */
import { h } from "../react.js";
import { timeAgo } from "../domain/format.js";
import { LINK, MUTED, ROW_DIVIDER } from "./theme.js";

export function IssueRow({ issue, t }) {
  const labels = issue.labels.slice(0, 3);
  const meta = [
    h(
      "span",
      {
        key: "repo",
        style: {
          padding: "1px 6px",
          borderRadius: 5,
          background: "color-mix(in srgb, currentColor 8%, transparent)",
          fontSize: 11.5,
        },
      },
      issue.repo
    ),
    h("span", { key: "number", style: { fontVariantNumeric: "tabular-nums" } }, `#${issue.number}`),
    h("span", { key: "dot1" }, "·"),
    h(
      "a",
      {
        key: "author",
        href: issue.authorUrl ?? `https://github.com/${issue.author}`,
        target: "_blank",
        rel: "noreferrer",
        style: { color: "inherit" },
      },
      issue.author
    ),
    h("span", { key: "dot2" }, "·"),
    h("span", { key: "age" }, timeAgo(issue.createdAt, t)),
    issue.comments > 0
      ? h("span", { key: "comments" }, `· ${t("issues.comments", { n: issue.comments })}`)
      : null,
  ];

  return h(
    "article",
    { style: { padding: "10px 0", borderTop: ROW_DIVIDER } },
    h(
      "a",
      {
        href: issue.url,
        target: "_blank",
        rel: "noreferrer",
        style: { ...LINK, fontWeight: 560, fontSize: 13.5, lineHeight: 1.4, textDecoration: "none" },
      },
      issue.title
    ),
    h(
      "div",
      {
        style: {
          ...MUTED,
          display: "flex",
          alignItems: "center",
          gap: 6,
          flexWrap: "wrap",
          fontSize: 12,
          marginTop: 5,
        },
      },
      meta,
      labels.map((label) =>
        h(
          "span",
          {
            key: `label-${label.name}`,
            style: { display: "inline-flex", alignItems: "center", gap: 4, marginLeft: 2 },
          },
          h("span", {
            style: {
              width: 6,
              height: 6,
              borderRadius: 3,
              background: `#${label.color ?? "8b949e"}`,
            },
          }),
          label.name
        )
      )
    )
  );
}
