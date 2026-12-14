import assert from "node:assert/strict";
import test from "node:test";
import { createTranslator, resolveLocale } from "../../src/standalone/i18n.js";

test("resolveLocale normalizes regional tags and falls back to English", () => {
  assert.equal(resolveLocale("pt-BR"), "pt");
  assert.equal(resolveLocale("pt_PT"), "pt");
  assert.equal(resolveLocale("PT"), "pt");
  assert.equal(resolveLocale("en-US"), "en");
  assert.equal(resolveLocale("fr-FR"), "en");
  assert.equal(resolveLocale(""), "en");
  assert.equal(resolveLocale(undefined, "pt"), "pt");
});

test("createTranslator resolves English and Portuguese keys with parameter interpolation", () => {
  const tEn = createTranslator("en");
  const tPt = createTranslator("pt-BR");

  assert.equal(tEn("header.repos.one", { n: 1 }), "1 repository");
  assert.equal(tEn("header.repos.other", { n: 12 }), "12 repositories");
  assert.equal(tEn("issues.filteredCount", { shown: 5, total: 20 }), "5 of 20");
  assert.equal(tPt("action.refresh"), "Atualizar");
  assert.equal(tPt("header.updated", { time: "14:30" }), "Atualizado às 14:30");
});

test("createTranslator preserves unknown keys and missing placeholders", () => {
  const t = createTranslator("en");

  assert.equal(t("missing.key"), "missing.key");
  assert.equal(t("header.updated", {}), "Updated {time}");
});
