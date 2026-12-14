/** The dashboard body: header, numbers, top contributors, pull requests, issues, releases, repos. */
import { h, useState } from "../react.js";
import { LINKEDIN_SHARE_URL } from "../config.js";
import { count, plural } from "../domain/format.js";
import { buildLinkedInMessage, buildMessage } from "../domain/message.js";
import { BUTTON, CARD, MUTED } from "./theme.js";
import { StatCard } from "./primitives.js";
import { ContributorsStrip } from "./Contributors.js";
import { IssuesCard } from "./IssuesCard.js";
import { MessageCard } from "./ShareMessage.js";
import { PullRequestsCard } from "./PullRequestsCard.js";
import { ReleasesCard } from "./Releases.js";
import { ReposCard } from "./ReposCard.js";
import { SplitRow } from "./SplitRow.js";
import { useDashboard } from "./useDashboard.js";

export function MonitorPanel({ t }) {
  const { snapshot, contributors, releases, activity, busy, refresh } = useDashboard();
  const [whatsappDraft, setWhatsappDraft] = useState(null);
  const [linkedinDraft, setLinkedinDraft] = useState(null);
  const data = snapshot.data;
  const org = data?.org?.login ?? "CodandoTV";
  const warnings = [
    ...(data?.warnings ?? []),
    ...(contributors.data?.warnings ?? []),
    ...(releases.data?.warnings ?? []),
    ...(activity.data?.warnings ?? []),
  ];
  const updatedAt =
    typeof data?.fetchedAt === "number" && data.fetchedAt > 0
      ? new Date(data.fetchedAt).toLocaleTimeString()
      : null;
  const contributorTotal =
    contributors.data?.total === undefined ? "…" : count(contributors.data.total);
  const messageLoading =
    releases.status === "loading" || activity.status === "loading";

  const generateWhatsappMessage = () => {
    setWhatsappDraft(
      buildMessage({
        org,
        releases: releases.data?.items ?? [],
        commits: activity.data?.items ?? [],
        windowDays: activity.data?.windowDays,
        issues: data?.issues?.total,
        contributors: contributors.data?.total,
        stars: data?.stars?.total,
        now: Date.now(),
      })
    );
  };

  const generateLinkedinMessage = () => {
    setLinkedinDraft(
      buildLinkedInMessage({
        org,
        releases: releases.data?.items ?? [],
        now: Date.now(),
      })
    );
  };

  const linkedinHref =
    linkedinDraft === null
      ? undefined
      : `${LINKEDIN_SHARE_URL}&text=${encodeURIComponent(linkedinDraft)}`;

  const whatsappHref =
    whatsappDraft === null
      ? undefined
      : `https://wa.me/?text=${encodeURIComponent(whatsappDraft)}`;

  return h(
    "div",
    {
      style: {
        height: "100%",
        minHeight: 0,
        overflowY: "auto",
        overflowX: "hidden",
      },
    },
    h(
      "div",
      {
        style: {
          maxWidth: 1120,
          margin: "0 auto",
          padding: "24px 28px 48px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        },
      },
      h(
        "header",
        {
          style: {
            display: "flex",
            alignItems: "center",
            gap: 14,
            flexWrap: "wrap",
          },
        },
        data?.org?.avatarUrl
          ? h("img", {
              src: data.org.avatarUrl,
              alt: "",
              width: 44,
              height: 44,
              style: { borderRadius: 10, display: "block" },
            })
          : null,
        h(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 } },
          h(
            "h1",
            { style: { margin: 0, fontSize: 21, fontWeight: 650, letterSpacing: "-0.2px" } },
            data?.org?.name ?? "CodandoTV"
          ),
          h(
            "div",
            {
              style: {
                ...MUTED,
                display: "flex",
                alignItems: "center",
                gap: 7,
                flexWrap: "wrap",
                fontSize: 12.5,
              },
            },
            h(
              "a",
              {
                href: data?.org?.url ?? `https://github.com/${org}`,
                target: "_blank",
                rel: "noreferrer",
                style: { color: "inherit" },
              },
              `@${org}`
            ),
            h("span", null, "·"),
            h("span", null, plural(t, "header.repos", data?.stars?.repoCount ?? 0, { n: count(data?.stars?.repoCount ?? 0) })),
            updatedAt === null ? null : h("span", null, "·"),
            updatedAt === null ? null : h("span", null, t("header.updated", { time: updatedAt }))
          )
        ),
        h(
          "div",
          { style: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 } },
          h("span", { style: { ...MUTED, fontSize: 12 } }, t("header.auto")),
          h(
            "button",
            {
              type: "button",
              onClick: () => refresh(true),
              disabled: busy,
              style: { ...BUTTON, opacity: busy ? 0.55 : 1 },
            },
            busy ? t("action.refreshing") : t("action.refresh")
          )
        )
      ),
      warnings.length > 0
        ? h(
            "div",
            {
              style: {
                ...CARD,
                padding: "10px 14px",
                fontSize: 12,
                borderColor: "color-mix(in srgb, #d29922 40%, transparent)",
                background: "color-mix(in srgb, #d29922 8%, transparent)",
              },
            },
            warnings.join(" · ")
          )
        : null,
      snapshot.status === "error" && data === undefined
        ? h(
            "div",
            { style: CARD },
            h("div", { style: { fontWeight: 600, marginBottom: 4 } }, t("error.title")),
            h("div", { style: { ...MUTED, fontSize: 12.5 } }, t("error.hint")),
            h(
              "div",
              { style: { fontSize: 12, marginTop: 8, fontFamily: "ui-monospace, monospace" } },
              snapshot.error
            ),
            h(
              "button",
              { type: "button", onClick: () => refresh(true), style: { ...BUTTON, marginTop: 12 } },
              t("action.retry")
            )
          )
        : null,
      h(
        "div",
        {
          style: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
            gap: 12,
          },
        },
        h(StatCard, {
          label: t("stat.issues"),
          value: data?.issues === undefined ? "…" : count(data.issues.total),
          hint: plural(t, "stat.issues.hint", data?.issues?.repos ?? 0),
        }),
        h(StatCard, {
          label: t("stat.pulls"),
          value:
            data?.pullRequests == null ? "…" : count(data.pullRequests.awaiting),
          hint: t("stat.pulls.hint"),
        }),
        h(StatCard, {
          label: t("stat.stars"),
          value: data?.stars === undefined ? "…" : count(data.stars.total),
          hint: plural(t, "stat.stars.hint", data?.stars?.repoCount ?? 0),
        }),
        h(StatCard, {
          label: t("stat.contributors"),
          value: contributorTotal,
          hint: t("stat.contributors.hint"),
        })
      ),
      h(
        "div",
        {
          style: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 16,
            alignItems: "start",
          },
        },
        h(MessageCard, {
          t,
          text: whatsappDraft ?? "",
          onChange: setWhatsappDraft,
          onGenerate: generateWhatsappMessage,
          generating: messageLoading,
          onClear: () => setWhatsappDraft(null),
          clearLabel: t("message.clear"),
          title: t("message.title"),
          hint: t("message.hint"),
          openHref: whatsappHref,
          openLabel: t("message.whatsapp"),
          accent: "#25d366",
          rows: 14,
          emptyHint: messageLoading ? t("state.loading") : t("message.empty"),
          generateLabel: t("message.generate"),
          regenerateLabel: t("message.regenerate"),
        }),
        h(MessageCard, {
          t,
          text: linkedinDraft ?? "",
          onChange: setLinkedinDraft,
          onGenerate: generateLinkedinMessage,
          generating: releases.status === "loading",
          onClear: () => setLinkedinDraft(null),
          clearLabel: t("linkedin.clear"),
          title: t("linkedin.title"),
          hint: t("linkedin.hint"),
          openHref: linkedinHref,
          openLabel: t("linkedin.open"),
          accent: "#0a66c2",
          rows: 14,
          emptyHint:
            releases.status === "loading"
              ? t("state.releases")
              : t("linkedin.empty"),
          generateLabel: t("linkedin.generate"),
          regenerateLabel: t("linkedin.regenerate"),
        })
      ),
      h(ContributorsStrip, { state: contributors, t }),
      h(PullRequestsCard, { state: snapshot, t, org }),
      h(SplitRow, {
        t,
        left: h(IssuesCard, { state: snapshot, t, org }),
        right: h(ReleasesCard, { state: releases, t }),
      }),
      h(ReposCard, { state: snapshot, t }),
      h("div", { style: { ...MUTED, fontSize: 11.5 } }, t("footer.note"))
    )
  );
}
