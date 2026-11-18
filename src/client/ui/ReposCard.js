/** Top repositories by stars, with language and archived/fork markers. */
import { h } from "../react.js";
import { count, plural } from "../domain/format.js";
import { CARD, LINK, MUTED, ROW_DIVIDER } from "./theme.js";
import { SectionHeading } from "./primitives.js";

export function ReposCard({ state, t }) {
  const repos = state.data?.stars?.top ?? [];
  if (repos.length === 0) return null;

  return h(
    "section",
    { style: CARD },
    h(SectionHeading, { title: t("repos.title") }),
    repos.map((repo, index) =>
      h(
        "div",
        {
          key: repo.name,
          style: {
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) auto auto",
            alignItems: "center",
            gap: 12,
            padding: "7px 0",
            borderTop: index === 0 ? "none" : ROW_DIVIDER,
          },
        },
        h(
          "div",
          { style: { display: "flex", alignItems: "baseline", gap: 7, minWidth: 0 } },
          h(
            "a",
            {
              href: repo.url,
              target: "_blank",
              rel: "noreferrer",
              style: {
                ...LINK,
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 560,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              },
            },
            repo.name
          ),
          repo.language === null
            ? null
            : h("span", { style: { ...MUTED, fontSize: 11.5 } }, repo.language),
          repo.archived === true
            ? h("span", { style: { ...MUTED, fontSize: 11.5 } }, "archived")
            : null
        ),
        h(
          "span",
          { style: { ...MUTED, fontSize: 11.5, width: 28, textAlign: "right" } },
          repo.fork === true ? "fork" : ""
        ),
        h(
          "span",
          {
            style: {
              fontSize: 12.5,
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
              textAlign: "right",
            },
            title: plural(t, "repos.stars", repo.stars, { n: count(repo.stars) }),
          },
          `★ ${count(repo.stars)}`
        )
      )
    )
  );
}
