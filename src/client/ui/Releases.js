/** Latest releases across the organization, with expandable two-line notes. */
import { h, useLayoutEffect, useMemo, useRef, useState } from "../react.js";
import { RELEASE_PAGE, RELEASE_PREVIEW_LINES } from "../config.js";
import { count, plural, timeAgo } from "../domain/format.js";
import { noteLines } from "../domain/notes.js";
import { BUTTON, CARD, LINK, MUTED, ROW_DIVIDER } from "./theme.js";
import { ErrorBanner, SectionHeading } from "./primitives.js";

/** Two-line release notes with a measured expand/collapse control. */
export function ReleaseNotes({ body, t }) {
  const lines = useMemo(() => noteLines(body), [body]);
  const nonEmpty = useMemo(
    () => lines.filter((line) => line.trim() !== ""),
    [lines]
  );
  const preview = nonEmpty.slice(0, RELEASE_PREVIEW_LINES).join("\n");
  const full = lines.join("\n").trim();
  const [open, setOpen] = useState(false);
  const noteRef = useRef(null);
  const [clipped, setClipped] = useState(false);

  useLayoutEffect(() => {
    if (open || preview.length === 0) return undefined;
    const element = noteRef.current;
    if (element === null) return undefined;
    const measure = () => setClipped(element.scrollHeight > element.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, preview]);

  if (nonEmpty.length === 0) return null;
  const expandable = open || clipped || nonEmpty.length > RELEASE_PREVIEW_LINES;

  return h(
    "div",
    { style: { marginTop: 6 } },
    h(
      "div",
      {
        ref: noteRef,
        style: {
          ...MUTED,
          fontSize: 12.5,
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          ...(open
            ? {}
            : {
                display: "-webkit-box",
                WebkitLineClamp: RELEASE_PREVIEW_LINES,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                maxHeight: 38,
              }),
        },
      },
      open ? full : preview
    ),
    expandable
      ? h(
          "button",
          {
            type: "button",
            "aria-expanded": open,
            onClick: () => setOpen((value) => !value),
            style: {
              ...BUTTON,
              marginTop: 6,
              padding: "3px 8px",
              fontSize: 11.5,
              background: "transparent",
            },
          },
          open ? t("releases.hideNotes") : t("releases.showNotes")
        )
      : null
  );
}

export function ReleaseRow({ release, t }) {
  const published =
    release.publishedAt === null || release.publishedAt === undefined
      ? null
      : new Date(release.publishedAt);
  const age =
    published === null || Number.isNaN(published.getTime())
      ? null
      : timeAgo(release.publishedAt, t);
  const showTag = release.title !== release.tag;

  return h(
    "article",
    { style: { padding: "10px 0", borderTop: ROW_DIVIDER } },
    h(
      "div",
      { style: { display: "flex", alignItems: "baseline", gap: 7, flexWrap: "wrap" } },
      h(
        "a",
        {
          href: release.url,
          target: "_blank",
          rel: "noreferrer",
          style: { ...LINK, fontWeight: 560, fontSize: 13.5, lineHeight: 1.4, textDecoration: "none" },
        },
        release.title
      ),
      release.prerelease
        ? h(
            "span",
            {
              style: {
                fontSize: 10.5,
                padding: "1px 6px",
                borderRadius: 5,
                border: "1px solid color-mix(in srgb, currentColor 20%, transparent)",
                ...MUTED,
              },
            },
            t("releases.prerelease")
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
          fontSize: 11.5,
          marginTop: 4,
        },
      },
      h(
        "a",
        {
          href: release.repoUrl,
          target: "_blank",
          rel: "noreferrer",
          style: {
            color: "inherit",
            padding: "1px 6px",
            borderRadius: 5,
            background: "color-mix(in srgb, currentColor 8%, transparent)",
          },
        },
        release.repo
      ),
      showTag
        ? h(
            "span",
            {
              style: {
                padding: "1px 6px",
                borderRadius: 5,
                border: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
                fontVariantNumeric: "tabular-nums",
              },
            },
            release.tag
          )
        : null,
      age === null
        ? null
        : h("span", { title: published.toLocaleDateString() }, `· ${age}`)
    ),
    h(ReleaseNotes, { body: release.body, t })
  );
}

export function ReleasesCard({ state, t }) {
  const [showAll, setShowAll] = useState(false);
  const data = state.data;
  const items = data?.items ?? [];
  const visible = showAll ? items : items.slice(0, RELEASE_PAGE);
  const failures = data?.failures ?? [];

  return h(
    "section",
    { style: CARD },
    h(SectionHeading, {
      title: t("releases.title"),
      detail: data === undefined ? undefined : plural(t, "releases.count", data.total, { n: count(data.total) }),
    }),
    state.status === "error" ? h(ErrorBanner, { t, error: state.error }) : null,
    items.length === 0
      ? state.status === "error"
        ? null
        : h(
            "div",
            { style: { ...MUTED, fontSize: 12.5, padding: "8px 0" } },
            state.status === "loading"
              ? t("state.releases")
              : failures.length > 0
                ? t("releases.partial", { repos: failures.join(", ") })
                : t("releases.empty")
          )
      : h("div", null, visible.map((release) => h(ReleaseRow, { key: release.id, release, t }))),
    items.length > RELEASE_PAGE
      ? h(
          "button",
          {
            type: "button",
            onClick: () => setShowAll((value) => !value),
            style: { ...BUTTON, marginTop: 12 },
          },
          showAll ? t("action.showLess") : t("releases.showMore", { n: items.length })
        )
      : null,
    items.length > 0 && failures.length > 0
      ? h(
          "div",
          { style: { ...MUTED, fontSize: 11.5, marginTop: 10 } },
          t("releases.partial", { repos: failures.join(", ") })
        )
      : null
  );
}
