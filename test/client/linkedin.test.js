import assert from "node:assert/strict";
import test from "node:test";
import { buildLinkedInMessage } from "../../src/client/domain/message.js";

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** Fixed clock so relative release ages stay deterministic. */
const NOW = Date.parse("2026-12-06T12:00:00Z");

function iso(offset) {
  return new Date(NOW - offset).toISOString();
}

test("buildLinkedInMessage assembles the pt-br post with links and descriptions", () => {
  const message = buildLinkedInMessage({
    org: "CodandoTV",
    now: NOW,
    releases: [
      {
        id: "alpha:v2",
        repo: "alpha",
        tag: "v2.0.0",
        title: "Second",
        url: "https://github.com/CodandoTV/alpha/releases/tag/v2.0.0",
        body: "## What's Changed\n* English change\n\n**Full Changelog**: https://example.com/compare",
        publishedAt: iso(2 * DAY),
      },
      {
        id: "beta:v1",
        repo: "beta",
        tag: "v1.0.0",
        title: "v1.0.0",
        url: "https://github.com/CodandoTV/beta/releases/tag/v1.0.0",
        body: "",
        publishedAt: iso(10 * DAY),
      },
    ],
  });

  assert.equal(
    message,
    [
      "🚀 Novidades do CodandoTV",
      "",
      "Confira as novidades mais recentes dos nossos projetos:",
      "",
      "📦 Novas versões",
      "",
      "• alpha v2.0.0 · há 2d",
      "Nova versão publicada no repositório alpha.",
      "https://github.com/CodandoTV/alpha/releases/tag/v2.0.0",
      "",
      "• beta v1.0.0 · há 10d",
      "Nova versão publicada no repositório beta.",
      "https://github.com/CodandoTV/beta/releases/tag/v1.0.0",
      "",
      "⭐ Dê uma estrela nos repositórios: https://github.com/CodandoTV",
      "🧠 Conheça o agent-skills: https://github.com/CodandoTV/agent-skills",
      "",
      "#opensource #mobiledev #softwareEngineering #AgenticAI",
    ].join("\n"),
  );
});

test("buildLinkedInMessage keeps raw English titles and notes out of the post", () => {
  const message = buildLinkedInMessage({
    now: NOW,
    releases: [
      {
        id: "alpha:v2",
        repo: "alpha",
        tag: "v2.0.0",
        title: "English release title",
        url: "https://github.com/CodandoTV/alpha/releases/tag/v2.0.0",
        body: "## What's Changed\n* English change\n\n**Full Changelog**: https://example.com/compare",
        publishedAt: iso(HOUR),
      },
    ],
  });

  assert.doesNotMatch(
    message,
    /English release title|English change|What's Changed|Full Changelog/,
  );
  assert.match(message, /Nova versão publicada no repositório alpha\./);
});

test("buildLinkedInMessage describes a pre-release in pt-br", () => {
  const message = buildLinkedInMessage({
    now: NOW,
    releases: [
      {
        id: "alpha:v2rc1",
        repo: "alpha",
        tag: "v2.0.0-rc1",
        title: "v2.0.0-rc1",
        url: "https://github.com/CodandoTV/alpha/releases/tag/v2.0.0-rc1",
        prerelease: true,
        publishedAt: iso(HOUR),
      },
    ],
  });

  assert.match(message, /Prévia da próxima versão do repositório alpha\./);
  assert.match(message, /• alpha v2\.0\.0-rc1 · há 1h/);
});

test("buildLinkedInMessage caps the post at three releases and two per repository", () => {
  const message = buildLinkedInMessage({
    now: NOW,
    releases: [
      { id: "a:v4", repo: "alpha", tag: "v4.0.0", title: "v4.0.0", url: "https://example.com/a4", publishedAt: iso(HOUR) },
      { id: "a:v3", repo: "alpha", tag: "v3.0.0", title: "v3.0.0", url: "https://example.com/a3", publishedAt: iso(2 * HOUR) },
      { id: "a:v2", repo: "alpha", tag: "v2.0.0", title: "v2.0.0", url: "https://example.com/a2", publishedAt: iso(3 * HOUR) },
      { id: "b:v1", repo: "beta", tag: "v1.0.0", title: "v1.0.0", url: "https://example.com/b1", publishedAt: iso(DAY) },
      { id: "g:v1", repo: "gamma", tag: "v1.0.0", title: "v1.0.0", url: "https://example.com/g1", publishedAt: iso(2 * DAY) },
    ],
  });

  assert.match(message, /• alpha v4\.0\.0/);
  assert.match(message, /• alpha v3\.0\.0/);
  assert.doesNotMatch(message, /alpha v2\.0\.0/);
  assert.match(message, /• beta v1\.0\.0/);
  assert.doesNotMatch(message, /• gamma v1\.0\.0/);
});

test("buildLinkedInMessage falls back to the repository URL and to a no-release post", () => {
  const withRepo = buildLinkedInMessage({
    now: NOW,
    releases: [
      {
        id: "alpha:v1",
        repo: "alpha",
        tag: "v1.0.0",
        title: "v1.0.0",
        repoUrl: "https://github.com/CodandoTV/alpha/releases",
        publishedAt: iso(DAY),
      },
      {
        id: "beta:v1",
        repo: "beta",
        tag: "v1.0.0",
        title: "v1.0.0",
        publishedAt: iso(DAY),
      },
    ],
  });

  assert.match(
    withRepo,
    /https:\/\/github\.com\/CodandoTV\/alpha\/releases/,
  );
  assert.doesNotMatch(withRepo, /• beta/);

  assert.equal(
    buildLinkedInMessage({ org: "CodandoTV", now: NOW }),
    [
      "🚀 Novidades do CodandoTV",
      "",
      "Ainda não há versões recentes para compartilhar por aqui.",
      "",
      "⭐ Dê uma estrela nos repositórios: https://github.com/CodandoTV",
      "🧠 Conheça o agent-skills: https://github.com/CodandoTV/agent-skills",
      "",
      "#opensource #mobiledev #softwareEngineering #AgenticAI",
    ].join("\n"),
  );
});

test("buildLinkedInMessage uses a plain-text headline with the expected CTA", () => {
  const message = buildLinkedInMessage({ now: NOW });

  assert.equal(message.split("\n")[0], "🚀 Novidades do CodandoTV");
  assert.doesNotMatch(message.split("\n")[0], /\*/);
  assert.match(message, /⭐ Dê uma estrela nos repositórios: https:\/\/github\.com\/CodandoTV/);
  assert.match(message, /🧠 Conheça o agent-skills: https:\/\/github\.com\/CodandoTV\/agent-skills/);
});

test("buildLinkedInMessage closes with the fixed hashtags even with no releases", () => {
  const message = buildLinkedInMessage({ now: NOW });

  assert.match(
    message,
    /\n\n#opensource #mobiledev #softwareEngineering #AgenticAI$/,
  );
});

test("buildLinkedInMessage adds #kotlin and #flutter from platform variant tags", () => {
  const message = buildLinkedInMessage({
    now: NOW,
    releases: [
      {
        id: "jujubaSVG:jujubasvg-flutter-2.1.0",
        repo: "jujubaSVG",
        tag: "jujubasvg-flutter-2.1.0",
        title: "jujubasvg-flutter-2.1.0",
        url: "https://github.com/CodandoTV/jujubaSVG/releases/tag/jujubasvg-flutter-2.1.0",
        publishedAt: iso(HOUR),
      },
      {
        id: "jujubaSVG:jujubasvg-kotlin-2.1.0",
        repo: "jujubaSVG",
        tag: "jujubasvg-kotlin-2.1.0",
        title: "jujubasvg-kotlin-2.1.0",
        url: "https://github.com/CodandoTV/jujubaSVG/releases/tag/jujubasvg-kotlin-2.1.0",
        publishedAt: iso(2 * HOUR),
      },
    ],
  });

  assert.match(
    message,
    /#opensource #mobiledev #softwareEngineering #AgenticAI #kotlin #flutter$/,
  );
  assert.equal(message.match(/#kotlin/g).length, 1);
  assert.equal(message.match(/#flutter/g).length, 1);
});

test("buildLinkedInMessage adds #android for an Android release", () => {
  const message = buildLinkedInMessage({
    now: NOW,
    releases: [
      {
        id: "Netflix-Android:v1",
        repo: "Netflix-Android",
        tag: "v1.2.0",
        title: "v1.2.0",
        url: "https://github.com/CodandoTV/Netflix-Android/releases/tag/v1.2.0",
        publishedAt: iso(DAY),
      },
    ],
  });

  assert.match(
    message,
    /#opensource #mobiledev #softwareEngineering #AgenticAI #android$/,
  );
});

test("buildLinkedInMessage reads the repository language for plain tags", () => {
  const kotlin = buildLinkedInMessage({
    now: NOW,
    releases: [
      {
        id: "CraftD:v1",
        repo: "CraftD",
        tag: "v1.0.0",
        title: "v1.0.0",
        url: "https://github.com/CodandoTV/CraftD/releases/tag/v1.0.0",
        language: "Kotlin",
        publishedAt: iso(HOUR),
      },
    ],
  });
  const dart = buildLinkedInMessage({
    now: NOW,
    releases: [
      {
        id: "todoapp_flutter:v1",
        repo: "todoapp_flutter",
        tag: "v1.0.0",
        title: "v1.0.0",
        url: "https://github.com/CodandoTV/todoapp_flutter/releases/tag/v1.0.0",
        language: "Dart",
        publishedAt: iso(HOUR),
      },
    ],
  });

  assert.match(kotlin, /#kotlin$/);
  assert.doesNotMatch(kotlin, /#flutter|#android/);
  assert.match(dart, /#flutter$/);
  assert.doesNotMatch(dart, /#kotlin|#android/);
});
