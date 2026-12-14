/**
 * Compose the short social messages of what the organization shipped lately:
 * the WhatsApp digest and the LinkedIn post.
 *
 * The copy is Brazilian Portuguese on purpose: the messages are shared with a
 * Portuguese-speaking audience regardless of the language the GUI runs in.
 * This module is pure — it only formats values the panel already loaded.
 *
 * Raw GitHub text (release notes, commit subjects) is usually English, so the
 * messages deliberately keep it out of the prose; the release links point at
 * the original details.
 */
import {
  LINKEDIN_RELEASES,
  LINKEDIN_RELEASES_PER_REPO,
  MESSAGE_COMMITS,
  MESSAGE_RELEASES,
  MESSAGE_RELEASES_PER_REPO,
} from "../config.js";
import { shortRepo } from "./format.js";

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

/** `• *repo* v1.2.3 · há 2d`, or null when there is nothing to show. */
function releaseLine(release, now) {
  const repo = String(
    release.repo ?? shortRepo(String(release.repoUrl ?? "")),
  ).trim();
  if (repo === "") return null;
  const tag = String(release.tag ?? "").trim();
  const parts = [`• *${repo}*`];
  if (tag !== "") parts.push(` ${tag}`);
  const age = ageLabel(release.publishedAt, now);
  if (age !== null) parts.push(` · ${age}`);
  return parts.join("");
}

/** `• repo v1.2.3 · há 2d`, a pt-br summary, and the release link. */
function linkedInReleaseBlock(release, now) {
  const repo = String(
    release.repo ?? shortRepo(String(release.repoUrl ?? "")),
  ).trim();
  if (repo === "") return null;
  const tag = String(release.tag ?? "").trim();
  const url = String(release.url ?? release.repoUrl ?? "").trim();
  if (url === "") return null;
  const heading = tag === "" ? repo : `${repo} ${tag}`;
  const age = ageLabel(release.publishedAt, now);
  const summary =
    release.prerelease === true
      ? `Prévia da próxima versão do repositório ${repo}.`
      : `Nova versão publicada no repositório ${repo}.`;
  return [
    `• ${heading}${age === null ? "" : ` · ${age}`}`,
    summary,
    url,
  ].join("\n");
}

/**
 * Count commits per repository, newest repository first. The commit subjects
 * are intentionally not part of the copy: they are usually written in English,
 * while the digest is pt-br. The count still shows which repositories moved.
 */
function commitGroups(commits) {
  const byRepo = new Map();
  for (const commit of commits) {
    if (commit === null || typeof commit !== "object") continue;
    const repo = String(commit.repo ?? "").trim();
    if (repo === "") continue;
    const at = Date.parse(commit.committedAt ?? "") || 0;
    const previous = byRepo.get(repo);
    if (previous === undefined) {
      byRepo.set(repo, { repo, at, count: 1 });
    } else {
      previous.count += 1;
      if (at > previous.at) previous.at = at;
    }
  }
  return [...byRepo.values()].sort(
    (a, b) => b.at - a.at || a.repo.localeCompare(b.repo),
  );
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
 * @returns a WhatsApp-formatted pt-br message with emojis, never empty.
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

  const sections = [`🚀 *Novidades do ${name}*`];

  if (releaseLines.length > 0) {
    sections.push(["📦 *Novas versões*", ...releaseLines].join("\n"));
  }

  if (groups.length > 0) {
    const scope = windowDays >= 2 ? ` (últimos ${windowDays} dias)` : "";
    const lines = groups.map((group) => {
      const label = group.count === 1 ? "commit" : "commits";
      return `• *${group.repo}*: ${group.count} ${label}`;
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

/** The hashtags every LinkedIn post carries, whatever it announces. */
const LINKEDIN_HASHTAGS = [
  "#opensource",
  "#mobiledev",
  "#softwareEngineering",
  "#AgenticAI",
];

/** The platform hashtags a post earns, in the order they are appended. */
const LINKEDIN_PLATFORM_HASHTAGS = [
  { tag: "#kotlin", words: ["kotlin"], languages: ["kotlin"] },
  { tag: "#flutter", words: ["flutter", "dart"], languages: ["dart"] },
  { tag: "#android", words: ["android"], languages: [] },
];

/**
 * Split repository names, tags, and titles into lowercase words, so
 * `jujubaSVG-flutter-2.1.0` and `Netflix-Android` are recognized even though
 * they are not written as plain prose.
 */
function wordsOf(...values) {
  const words = new Set();
  for (const value of values) {
    const text = String(value ?? "").replace(/([a-z0-9])([A-Z])/g, "$1 $2");
    for (const word of text.toLowerCase().split(/[^a-z0-9]+/)) {
      if (word !== "") words.add(word);
    }
  }
  return words;
}

/** Which platform hashtags the releases of the post call for. */
function platformHashtags(releases) {
  const words = wordsOf(
    ...releases.flatMap((release) => [
      release.repo,
      release.tag,
      release.title,
      release.repoUrl,
    ]),
  );
  const languages = new Set(
    releases.map((release) => String(release.language ?? "").toLowerCase()),
  );
  return LINKEDIN_PLATFORM_HASHTAGS.filter(
    ({ words: needed, languages: codes }) =>
      needed.some((word) => words.has(word)) ||
      codes.some((code) => languages.has(code)),
  ).map(({ tag }) => tag);
}

/** The closing hashtag line: the fixed set plus whatever the releases imply. */
function hashtagLine(releases) {
  return [...LINKEDIN_HASHTAGS, ...platformHashtags(releases)].join(" ");
}

/**
 * Build the plain-text post for LinkedIn.
 *
 * Unlike the WhatsApp digest this post is not chat-formatted: LinkedIn shows
 * raw URLs, so every release carries its heading, a short pt-br description,
 * and the link itself. Raw release notes are not copied into the post because
 * they are usually written in English. The post closes with the fixed hashtags
 * plus the platform ones its releases point at (Kotlin, Flutter, Android).
 *
 * @param org - organization login shown in the headline and the links.
 * @param releases - latest releases across the organization.
 * @param now - clock used for the relative release ages.
 * @returns a plain-text pt-br LinkedIn post with a headline, links, and hashtags.
 */
export function buildLinkedInMessage({
  org = "CodandoTV",
  releases = [],
  now = Date.now(),
} = {}) {
  const name = String(org ?? "").trim() || "CodandoTV";
  const digest = digestReleases(
    releases,
    LINKEDIN_RELEASES,
    LINKEDIN_RELEASES_PER_REPO,
  );
  const blocks = digest
    .map((release) => linkedInReleaseBlock(release, now))
    .filter((block) => block !== null);

  const sections = [`🚀 Novidades do ${name}`];

  if (blocks.length > 0) {
    sections.push("Confira as novidades mais recentes dos nossos projetos:");
    sections.push(["📦 Novas versões", ...blocks].join("\n\n"));
  } else {
    sections.push("Ainda não há versões recentes para compartilhar por aqui.");
  }

  sections.push(
    [
      `⭐ Dê uma estrela nos repositórios: https://github.com/${name}`,
      `🧠 Conheça o agent-skills: https://github.com/${name}/agent-skills`,
    ].join("\n"),
  );

  sections.push(hashtagLine(digest));

  return sections.join("\n\n");
}
