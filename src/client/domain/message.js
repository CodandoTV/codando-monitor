/**
 * Compose the short WhatsApp digest of what the organization shipped lately.
 *
 * The copy is Brazilian Portuguese on purpose: the message is shared with a
 * Portuguese-speaking audience regardless of the language the GUI runs in.
 * This module is pure — it only formats values the panel already loaded.
 */
import {
  MESSAGE_COMMITS,
  MESSAGE_RELEASES,
  MESSAGE_RELEASES_PER_REPO,
} from "../config.js";
import { shortRepo } from "./format.js";

/** Collapse whitespace and cut a label at `max` characters. */
function clip(text, max) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

/** Locale-aware count, kept out of the message when it is not a number. */
function amount(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value.toLocaleString("pt-BR")
    : null;
}

/** The one/other label of a count in Portuguese. */
function noun(value, one, other) {
  return value === 1 ? one : other;
}

/** Compact age such as `há 3d`; null when the date is unusable. */
function ageLabel(iso, now) {
  const at = Date.parse(iso ?? "");
  if (!Number.isFinite(at) || at <= 0) return null;
  const elapsed = Math.max(1, (now - at) / 1000);
  if (elapsed < 60) return "agora";
  const minutes = elapsed / 60;
  if (minutes < 60) return `há ${Math.floor(minutes)}min`;
  const hours = minutes / 60;
  if (hours < 24) return `há ${Math.floor(hours)}h`;
  const days = hours / 24;
  if (days < 31) return `há ${Math.floor(days)}d`;
  const months = days / 30;
  if (months < 12) {
    const whole = Math.floor(months);
    return `há ${whole} ${noun(whole, "mês", "meses")}`;
  }
  const years = Math.floor(months / 12);
  return `há ${years} ${noun(years, "ano", "anos")}`;
}

/** Newest first, so the digest always leads with the latest release. */
function newestReleases(releases) {
  return releases
    .filter((release) => release !== null && typeof release === "object")
    .map((release) => ({
      release,
      repo: String(
        release.repo ?? shortRepo(String(release.repoUrl ?? "")),
      ).trim(),
      at: Date.parse(release.publishedAt ?? "") || 0,
    }))
    .filter((entry) => entry.repo !== "")
    .sort(
      (a, b) =>
        b.at - a.at ||
        String(a.release.id ?? "").localeCompare(String(b.release.id ?? "")),
    )
    .map((entry) => entry.release);
}

/**
 * Up to `limit` releases, newest first, with at most `perRepo` from the same
 * repository. A repository that ships platform variants (Kotlin and Flutter,
 * say) still gets both in, while one busy repository cannot fill the digest.
 */
function digestReleases(releases, limit, perRepo) {
  const used = new Map();
  const result = [];
  for (const release of newestReleases(releases)) {
    const repo = String(
      release.repo ?? shortRepo(String(release.repoUrl ?? "")),
    ).trim();
    const count = used.get(repo) ?? 0;
    if (count >= perRepo) continue;
    used.set(repo, count + 1);
    result.push(release);
    if (result.length >= limit) break;
  }
  return result;
}

/** Drop a title that merely repeats the tag, such as `v1.0.0` or `App 1.0.0`. */
function titleFor(release, tag) {
  const title = clip(release.title, 52);
  if (title === "") return "";
  if (tag === "") return title;
  const lower = title.toLowerCase();
  const tagText = tag.toLowerCase();
  const bare = tagText.replace(/^v/, "");
  return lower === tagText ||
    lower === bare ||
    lower.endsWith(` ${tagText}`) ||
    (bare !== "" && lower.endsWith(` ${bare}`))
    ? ""
    : title;
}

/** `• *repo* v1.2.3 — title · há 2d`, or null when there is nothing to show. */
function releaseLine(release, now) {
  const repo = String(
    release.repo ?? shortRepo(String(release.repoUrl ?? "")),
  ).trim();
  if (repo === "") return null;
  const tag = String(release.tag ?? "").trim();
  const title = titleFor(release, tag);
  const parts = [`• *${repo}*`];
  if (tag !== "") parts.push(` ${tag}`);
  if (title !== "") parts.push(` — ${title}`);
  const age = ageLabel(release.publishedAt, now);
  if (age !== null) parts.push(` · ${age}`);
  return parts.join("");
}

/**
 * One entry per repository: its newest commit plus how many commits it got.
 * Grouping keeps a chatty repository from hiding every other one in the digest,
 * and version-bump commits stay in the count without becoming the headline.
 */
const BUMP_COMMIT = /^(bump version\b|chore(\([^)]*\))?:\s*(bump|release))/i;

function commitGroups(commits) {
  const byRepo = new Map();
  for (const commit of commits) {
    if (commit === null || typeof commit !== "object") continue;
    const repo = String(commit.repo ?? "").trim();
    const message = clip(commit.message, 76);
    if (repo === "" || message === "") continue;
    const at = Date.parse(commit.committedAt ?? "") || 0;
    const previous = byRepo.get(repo);
    if (previous === undefined) {
      const noise = BUMP_COMMIT.test(message);
      byRepo.set(repo, {
        repo,
        message,
        at,
        count: 1,
        highlight: noise ? null : message,
        highlightAt: noise ? 0 : at,
      });
    } else {
      previous.count += 1;
      if (at > previous.at) {
        previous.at = at;
        previous.message = message;
      }
      if (!BUMP_COMMIT.test(message) && at > previous.highlightAt) {
        previous.highlight = message;
        previous.highlightAt = at;
      }
    }
  }
  return [...byRepo.values()]
    .map((group) => ({ ...group, message: group.highlight ?? group.message }))
    .sort((a, b) => b.at - a.at || a.repo.localeCompare(b.repo));
}

/** The stats footer: whatever of issues, contributors, and stars is known. */
function statsLine({ issues, contributors, stars }) {
  const facts = [];
  const issueCount = amount(issues);
  if (issueCount !== null) {
    facts.push(`🐛 ${issueCount} ${noun(issues, "issue aberta", "issues abertas")}`);
  }
  const peopleCount = amount(contributors);
  if (peopleCount !== null) {
    facts.push(
      `👥 ${peopleCount} ${noun(contributors, "contribuidor", "contribuidores")}`,
    );
  }
  const starCount = amount(stars);
  if (starCount !== null) {
    facts.push(`⭐ ${starCount} ${noun(stars, "estrela", "estrelas")}`);
  }
  return facts.length === 0 ? null : facts.join(" · ");
}

/**
 * Build the message for the WhatsApp share button.
 *
 * @param org - organization login shown in the headline and the link.
 * @param releases - latest releases across the organization.
 * @param commits - recent commits across the organization.
 * @param windowDays - the activity window the commits cover.
 * @param issues - open-issue total, when known.
 * @param contributors - contributor total, when known.
 * @param stars - star total, when known.
 * @param now - clock used for the relative release ages.
 * @returns a WhatsApp-formatted message with emojis, never empty.
 */
export function buildMessage({
  org = "CodandoTV",
  releases = [],
  commits = [],
  windowDays = 7,
  issues,
  contributors,
  stars,
  now = Date.now(),
} = {}) {
  const name = String(org ?? "").trim() || "CodandoTV";

  const releaseLines = digestReleases(
    releases,
    MESSAGE_RELEASES,
    MESSAGE_RELEASES_PER_REPO,
  )
    .map((release) => releaseLine(release, now))
    .filter((line) => line !== null);

  const groups = commitGroups(commits).slice(0, MESSAGE_COMMITS);

  const sections = [`🚀 *Novidades da ${name}*`];

  if (releaseLines.length > 0) {
    sections.push(["📦 *Releases*", ...releaseLines].join("\n"));
  }

  if (groups.length > 0) {
    const scope = windowDays >= 2 ? ` (últimos ${windowDays} dias)` : "";
    const lines = groups.map((group) => {
      const extra = group.count > 1 ? ` (${group.count} commits)` : "";
      return `• *${group.repo}*${extra}: ${group.message}`;
    });
    sections.push([`🛠️ *Código em movimento*${scope}`, ...lines].join("\n"));
  }

  if (releaseLines.length === 0 && groups.length === 0) {
    sections.push("_Sem novidades nas últimas semanas, mas o código segue vivo!_ 💚");
  }

  const stats = statsLine({ issues, contributors, stars });
  if (stats !== null) sections.push(stats);

  sections.push(
    [
      "🤖 *IA com as pessoas no centro*",
      "A gente usa IA para potencializar o trabalho humano, não para substituí-lo.",
      "",
      `⭐ Dê uma estrela nos nossos repositórios: github.com/${name}`,
      `🧠 Conheça o agent-skills: github.com/${name}/agent-skills`,
    ].join("\n"),
  );

  return sections.join("\n\n");
}
