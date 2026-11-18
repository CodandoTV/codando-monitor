/** Top contributors above the feed, collapsed to five plus a `+N` chip. */
import { h, useState } from "../react.js";
import { TOP_CONTRIBUTORS } from "../config.js";
import { count, plural } from "../domain/format.js";
import { BUTTON, CARD, LINK, MUTED } from "./theme.js";
import { SectionHeading } from "./primitives.js";

export function ContributorChip({ person, t }) {
  const contributions = plural(t, "contributors.commits", person.contributions, {
    n: count(person.contributions),
  });
  const repos = plural(t, "contributors.repos", person.repos.length);
  return h(
    "div",
    {
      title: `${contributions} · ${repos}`,
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        padding: "4px 10px 4px 5px",
        borderRadius: 999,
        background: "color-mix(in srgb, currentColor 5%, transparent)",
        border: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
        minWidth: 0,
      },
    },
    person.avatarUrl === null
      ? h("span", { style: { width: 22, height: 22, flex: "0 0 auto" } })
      : h("img", {
          src: person.avatarUrl,
          alt: "",
          width: 22,
          height: 22,
          loading: "lazy",
          style: { borderRadius: 11, display: "block", flex: "0 0 auto" },
        }),
    h(
      "a",
      {
        href: person.url,
        target: "_blank",
        rel: "noreferrer",
        style: {
          ...LINK,
          textDecoration: "none",
          fontSize: 12.5,
          fontWeight: 560,
          maxWidth: 150,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        },
      },
      person.login
    ),
    person.login.endsWith("[bot]")
      ? h(
          "span",
          {
            style: {
              fontSize: 10,
              padding: "0 5px",
              borderRadius: 4,
              background: "color-mix(in srgb, currentColor 10%, transparent)",
              ...MUTED,
            },
          },
          t("contributors.bot")
        )
      : null,
    h(
      "span",
      {
        style: {
          ...MUTED,
          fontSize: 11.5,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        },
      },
      count(person.contributions)
    )
  );
}

export function ContributorsStrip({ state, t }) {
  const [showAll, setShowAll] = useState(false);
  const data = state.data;
  const items = data?.items ?? [];
  const visible = showAll ? items : items.slice(0, TOP_CONTRIBUTORS);
  const hidden = Math.max(0, items.length - TOP_CONTRIBUTORS);
  const failures = data?.failures ?? [];
  const emptyText = state.status === "loading" ? t("state.contributors") : t("contributors.empty");
  const toggleLabel = showAll
    ? t("contributors.collapse")
    : t("contributors.expand", { n: hidden });
  const errorLine =
    state.status === "error"
      ? h(
          "div",
          { style: { ...MUTED, fontSize: 12.5, padding: "2px 0 4px" } },
          `${t("contributors.error")} ${state.error ?? ""}`.trim()
        )
      : null;

  return h(
    "section",
    { style: { ...CARD, padding: "13px 16px" } },
    h(SectionHeading, {
      title: t("contributors.title"),
      detail: data === undefined ? undefined : plural(t, "contributors.count", data.total, { n: count(data.total) }),
    }),
    errorLine,
    items.length === 0
      ? state.status === "error"
        ? null
        : h(
            "div",
            { style: { ...MUTED, fontSize: 12.5, padding: "2px 0 4px" } },
            failures.length > 0
              ? t("contributors.partial", { repos: failures.join(", ") })
              : emptyText
          )
      : h(
          "div",
          { style: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 } },
          visible.map((person) => h(ContributorChip, { key: person.login, person, t })),
          hidden > 0
            ? h(
                "button",
                {
                  type: "button",
                  "aria-expanded": showAll,
                  "aria-label": toggleLabel,
                  title: toggleLabel,
                  onClick: () => setShowAll((value) => !value),
                  style: { ...BUTTON, padding: "5px 11px", borderRadius: 999, fontWeight: 600 },
                },
                showAll ? t("action.showLess") : `+${hidden}`
              )
            : null
        ),
    items.length > 0 && failures.length > 0
      ? h(
          "div",
          { style: { ...MUTED, fontSize: 11.5, marginTop: 8 } },
          t("contributors.partial", { repos: failures.join(", ") })
        )
      : null
  );
}
