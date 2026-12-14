import assert from "node:assert/strict";
import test from "node:test";
import { buildMessage } from "../../src/client/domain/message.js";

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** Fixed clock so relative release ages stay deterministic. */
const NOW = Date.parse("2026-12-06T12:00:00Z");

function iso(offset) {
  return new Date(NOW - offset).toISOString();
}

test("buildMessage assembles the short pt-br digest in the intended order", () => {
  const message = buildMessage({
    org: "CodandoTV",
    now: NOW,
    releases: [
      { id: "a:v2", repo: "alpha", tag: "v2.0.0", title: "Second", publishedAt: iso(2 * DAY) },
      { id: "b:v1", repo: "beta", tag: "v1.0.0", title: "v1.0.0", publishedAt: iso(10 * DAY) },
      { id: "c:v3", repo: "gamma", tag: "v3.0.0", title: "Third", publishedAt: iso(1 * DAY) },
      { id: "d:v1", repo: "delta", tag: "v1.0.0", title: "Oldest", publishedAt: iso(20 * DAY) },
    ],
    commits: [
      { repo: "alpha", message: "feat: one", committedAt: iso(1 * HOUR) },
      { repo: "alpha", message: "fix: two", committedAt: iso(2 * HOUR) },
      { repo: "beta", message: "docs: three", committedAt: iso(3 * HOUR) },
      { repo: "gamma", message: "chore: four", committedAt: iso(4 * HOUR) },
      { repo: "delta", message: "test: five", committedAt: iso(5 * HOUR) },
      { repo: "epsilon", message: "build: six", committedAt: iso(6 * HOUR) },
    ],
    windowDays: 7,
    issues: 12,
    contributors: 8,
    stars: 340,
  });

  assert.equal(
    message,
    [
      "🚀 *Novidades do CodandoTV*",
      "",
      "📦 *Novas versões*",
      "• *gamma* v3.0.0 · há 1d",
      "• *alpha* v2.0.0 · há 2d",
      "• *beta* v1.0.0 · há 10d",
      "• *delta* v1.0.0 · há 20d",
      "",
      "🛠️ *Código em movimento* (últimos 7 dias)",
      "• *alpha*: 2 commits",
      "• *beta*: 1 commit",
      "• *gamma*: 1 commit",
      "• *delta*: 1 commit",
      "",
      "🐛 12 issues abertas · 👥 8 contribuidores · ⭐ 340 estrelas",
      "",
      "🤖 *IA com as pessoas no centro*",
      "A gente usa IA para potencializar o trabalho humano, não para substituí-lo.",
      "",
      "⭐ Dê uma estrela nos nossos repositórios: github.com/CodandoTV",
      "🧠 Conheça o agent-skills: github.com/CodandoTV/agent-skills",
    ].join("\n"),
  );
});

test("buildMessage keeps at most two releases of each repository", () => {
  const message = buildMessage({
    now: NOW,
    releases: [
      { id: "a:v4", repo: "alpha", tag: "v4.0.0", title: "v4.0.0", publishedAt: iso(HOUR) },
      { id: "a:v3", repo: "alpha", tag: "v3.0.0", title: "v3.0.0", publishedAt: iso(2 * HOUR) },
      { id: "a:v2", repo: "alpha", tag: "v2.0.0", title: "v2.0.0", publishedAt: iso(3 * HOUR) },
      { id: "b:v1", repo: "beta", tag: "v1.0.0", title: "v1.0.0", publishedAt: iso(DAY) },
    ],
  });

  assert.match(message, /• \*alpha\* v4\.0\.0/);
  assert.match(message, /• \*alpha\* v3\.0\.0/);
  assert.doesNotMatch(message, /alpha\* v2\.0\.0/);
  assert.match(message, /• \*beta\* v1\.0\.0/);
});

test("buildMessage includes the Kotlin and Flutter releases of one repository", () => {
  const message = buildMessage({
    now: NOW,
    releases: [
      {
        id: "jujubaSVG:jujubasvg-flutter-2.1.0",
        repo: "jujubaSVG",
        tag: "jujubasvg-flutter-2.1.0",
        title: "jujubasvg-flutter-2.1.0",
        publishedAt: iso(2_000),
      },
      {
        id: "jujubaSVG:jujubasvg-kotlin-2.1.0",
        repo: "jujubaSVG",
        tag: "jujubasvg-kotlin-2.1.0",
        title: "jujubasvg-kotlin-2.1.0",
        publishedAt: iso(5_000),
      },
      {
        id: "popcorn:v3",
        repo: "popcorn-guineapig",
        tag: "v3.4.0",
        title: "v3.4.0",
        publishedAt: iso(20 * DAY),
      },
    ],
  });

  assert.match(message, /• \*jujubaSVG\* jujubasvg-flutter-2\.1\.0 · agora/);
  assert.match(message, /• \*jujubaSVG\* jujubasvg-kotlin-2\.1\.0 · agora/);
  assert.match(message, /• \*popcorn-guineapig\* v3\.4\.0/);
});

test("buildMessage caps the release list at four lines", () => {
  const releases = ["alpha", "beta", "gamma", "delta", "epsilon"].map(
    (repo, index) => ({
      id: `${repo}:v1`,
      repo,
      tag: "v1.0.0",
      title: "v1.0.0",
      publishedAt: iso((index + 1) * HOUR),
    }),
  );

  const message = buildMessage({ now: NOW, releases });

  assert.match(message, /• \*alpha\* v1\.0\.0/);
  assert.match(message, /• \*delta\* v1\.0\.0/);
  assert.doesNotMatch(message, /• \*epsilon\* v1\.0\.0/);
});

test("buildMessage summarizes recent code with pt-br commit counts, not subjects", () => {
  const message = buildMessage({
    now: NOW,
    commits: [
      { repo: "alpha", message: "Bump version to 2.2.0", committedAt: iso(HOUR) },
      { repo: "alpha", message: "feat: real change", committedAt: iso(2 * HOUR) },
      { repo: "beta", message: "fix: one", committedAt: iso(3 * HOUR) },
    ],
  });

  assert.match(message, /• \*alpha\*: 2 commits/);
  assert.match(message, /• \*beta\*: 1 commit/);
  assert.doesNotMatch(message, /Bump version|feat: real change|fix: one/);
});

test("buildMessage keeps a friendly fallback when there is no recent activity", () => {
  const message = buildMessage({ org: "CodandoTV", now: NOW });

  assert.equal(
    message,
    [
      "🚀 *Novidades do CodandoTV*",
      "",
      "_Sem novidades nas últimas semanas, mas o código segue vivo!_ 💚",
      "",
      "🤖 *IA com as pessoas no centro*",
      "A gente usa IA para potencializar o trabalho humano, não para substituí-lo.",
      "",
      "⭐ Dê uma estrela nos nossos repositórios: github.com/CodandoTV",
      "🧠 Conheça o agent-skills: github.com/CodandoTV/agent-skills",
    ].join("\n"),
  );
});

test("buildMessage always closes with the star and agent-skills call to action", () => {
  const message = buildMessage({ org: "CodandoTV", now: NOW, issues: 3 });

  assert.match(message, /⭐ Dê uma estrela nos nossos repositórios: github\.com\/CodandoTV/);
  assert.match(
    message,
    /🧠 Conheça o agent-skills: github\.com\/CodandoTV\/agent-skills/,
  );
  assert.match(message, /IA com as pessoas no centro/);
  assert.match(message, /potencializar o trabalho humano/);
});

test("buildMessage uses singular pt-br nouns and skips unknown counts", () => {
  const message = buildMessage({
    org: "CodandoTV",
    now: NOW,
    issues: 1,
    contributors: 1,
    stars: 1,
  });

  assert.match(message, /🐛 1 issue aberta · 👥 1 contribuidor · ⭐ 1 estrela/);
  assert.doesNotMatch(buildMessage({ now: NOW, issues: 0 }), /🐛/);
  assert.doesNotMatch(buildMessage({ now: NOW }), /👥/);
});

test("buildMessage keeps raw English titles and commit subjects out of the digest", () => {
  const message = buildMessage({
    now: NOW,
    releases: [
      {
        repo: "alpha",
        tag: "v1.0.0",
        title: "English release title",
        publishedAt: iso(DAY),
      },
    ],
    commits: [
      {
        repo: "beta",
        message: "English commit subject",
        committedAt: iso(HOUR),
      },
    ],
  });

  assert.doesNotMatch(message, /English release title/);
  assert.doesNotMatch(message, /English commit subject/);
  assert.match(message, /• \*alpha\* v1\.0\.0 · há 1d/);
  assert.match(message, /• \*beta\*: 1 commit/);
});

test("buildMessage formats older releases in months", () => {
  const message = buildMessage({
    now: NOW,
    releases: [{ repo: "alpha", tag: "v1.0.0", title: "v1.0.0", publishedAt: iso(65 * DAY) }],
  });

  assert.match(message, /• \*alpha\* v1\.0\.0 · há 2 meses/);
});
