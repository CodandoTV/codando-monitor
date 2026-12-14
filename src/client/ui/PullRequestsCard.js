/** Pull requests waiting for a maintainer review, oldest first. */
import { h, useState } from "../react.js";
import { PULL_REQUEST_PAGE } from "../config.js";
import { count, plural, timeAgo } from "../domain/format.js";
import { pullsTarget } from "../domain/pulls.js";
import { BUTTON, CARD, LINK, MUTED, ROW_DIVIDER } from "./theme.js";
import { SectionHeading } from "./primitives.js";

/** One queued pull request: title, repository, number, author, and age. */
function PullRequestRow({ pr, t }) {
  const created = Date.parse(pr.createdAt ?? "");
  const age = Number.isNaN(created) ? null : timeAgo(pr.createdAt, t);
  const repoHref = pr.repoUrl ?? pr.url;
  const authorHref = pr.authorUrl ?? `https://github.com/${pr.author}`;

  return h(
    "article",
    { style: { padding: "10px 0", borderTop: ROW_DIVIDER } },
    h(
      "div",
      { style: { display: "flex", alignItems: "baseline", gap: 7, flexWrap: "wrap" } },
      h(
        "a",
        {
          href: pr.url,
          target: "_blank",
          rel: "noreferrer",
          style: {
            ...LINK,
            fontWeight: 560,
            fontSize: 13.5,
            lineHeight: 1.4,
            textDecoration: "none",
          },
        },
        pr.title
      ),
      pr.changesRequested
        ? h(
            "span",
            {
              style: {
                fontSize: 10.5,
                padding: "1px 6px",
                borderRadius: 5,
                border: "1px solid color-mix(in srgb, #d29922 40%, transparent)",
                background: "color-mix(in srgb, #d29922 14%, transparent)",
              },
            },
            t("pulls.changes")
          )
        : null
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
      pr.repo === ""
        ? null
        : h(
            "a",
            {
              href: repoHref,
              target: "_blank",
              rel: "noreferrer",
              style: {
                color: "inherit",
                padding: "1px 6px",
                borderRadius: 5,
                background: "color-mix(in srgb, currentColor 8%, transparent)",
                fontSize: 11.5,
              },
            },
            pr.repo
          ),
      h("span", { style: { fontVariantNumeric: "tabular-nums" } }, `#${pr.number}`),
      h("span", null, "·"),
      h(
        "a",
        { href: authorHref, target: "_blank", rel: "noreferrer", style: { color: "inherit" } },
        pr.author
      ),
      age === null
        ? null
        : h(
            "span",
            { title: new Date(pr.createdAt).toLocaleDateString() },
            `· ${age}`
          )
    )
  );
}

export function PullRequestsCard({ state, t, org }) {
  const [showAll, setShowAll] = useState(false);
  const data = state.data;
  const queue = data?.pullRequests ?? null;
  const items = queue?.items ?? [];
  const visible = showAll ? items : items.slice(0, PULL_REQUEST_PAGE);

  let body;
  if (data === undefined) {
    body = h(
      "div",
      { style: { ...MUTED, fontSize: 12.5, padding: "8px 0" } },
      t("state.pulls")
    );
  } else if (queue === null) {
    body = h(
      "div",
      { style: { ...MUTED, fontSize: 12.5, padding: "8px 0" } },
      t("pulls.error")
    );
  } else if (items.length === 0) {
    body = h(
      "div",
      { style: { ...MUTED, fontSize: 12.5, padding: "8px 0" } },
      t("pulls.empty")
    );
  } else {
    body = h(
      "div",
      null,
      visible.map((pr) => h(PullRequestRow, { key: pr.url, pr, t }))
    );
  }

  return h(
    "section",
    { style: CARD },
    h(SectionHeading, {
      title: t("pulls.title"),
      detail:
        queue === null
          ? undefined
          : plural(t, "pulls.count", items.length, { n: count(items.length) }),
      action:
        data === undefined
          ? undefined
          : h(
              "a",
              {
                href: pullsTarget(org),
                target: "_blank",
                rel: "noreferrer",
                style: LINK,
              },
              t("pulls.viewAll")
            ),
    }),
    body,
    items.length > PULL_REQUEST_PAGE
      ? h(
          "button",
          {
            type: "button",
            onClick: () => setShowAll((value) => !value),
            style: { ...BUTTON, marginTop: 12 },
          },
          showAll ? t("action.showLess") : t("action.showAll", { n: items.length })
        )
      : null,
    queue?.truncated === true
      ? h(
          "div",
          { style: { ...MUTED, fontSize: 11.5, marginTop: 10 } },
          t("pulls.truncated", { n: count(queue.limit) })
        )
      : null
  );
}
