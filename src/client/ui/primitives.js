/** Small presentational pieces shared by the dashboard cards. */
import { h } from "../react.js";
import { CARD, MUTED } from "./theme.js";

/** A block heading shared by the dashboard sections. */
export function SectionHeading({ title, detail, action }) {
  return h(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "baseline",
        gap: 8,
        flexWrap: "wrap",
        marginBottom: 10,
      },
    },
    h("h2", { style: { margin: 0, fontSize: 14.5, fontWeight: 650 } }, title),
    detail === undefined ? null : h("span", { style: { ...MUTED, fontSize: 12.5 } }, detail),
    action === undefined ? null : h("span", { style: { marginLeft: "auto", fontSize: 12.5 } }, action)
  );
}

export function StatCard({ label, value, hint }) {
  return h(
    "div",
    { style: CARD },
    h(
      "div",
      {
        style: {
          ...MUTED,
          fontSize: 11.5,
          textTransform: "uppercase",
          letterSpacing: "0.07em",
          fontWeight: 600,
        },
      },
      label
    ),
    h("div", { style: { fontSize: 32, fontWeight: 650, lineHeight: 1.15, marginTop: 6 } }, value),
    h("div", { style: { ...MUTED, fontSize: 12.5, marginTop: 4 } }, hint)
  );
}

export function ErrorBanner({ t, error }) {
  return h(
    "div",
    {
      style: {
        ...CARD,
        borderColor: "color-mix(in srgb, #f85149 45%, transparent)",
        background: "color-mix(in srgb, #f85149 9%, transparent)",
      },
    },
    h("div", { style: { fontWeight: 600, marginBottom: 4 } }, t("error.title")),
    h("div", { style: { ...MUTED, fontSize: 12.5 } }, t("error.hint")),
    error === undefined
      ? null
      : h(
          "div",
          {
            style: {
              fontSize: 11.5,
              marginTop: 8,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              wordBreak: "break-word",
            },
          },
          error
        )
  );
}
