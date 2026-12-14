/**
 * Standalone i18n helper for the local desktop shell.
 *
 * Reuses the exact English and Portuguese dictionaries from the DSH client
 * bundle and implements the same `t(key, params)` contract that `MonitorPanel`
 * expects from Cordis.
 */
import { en } from "../client/locales/en.js";
import { pt } from "../client/locales/pt.js";

export const DICTIONARIES = { en, pt };
export const SUPPORTED_LOCALES = ["en", "pt"];

/** Normalize any BCP-47 tag (e.g. "pt-BR", "en-US") to a supported locale. */
export function resolveLocale(preferred, fallback = "en") {
  if (typeof preferred !== "string" || preferred.trim() === "") return fallback;
  const tag = preferred.trim().toLowerCase();
  if (tag === "pt" || tag.startsWith("pt-") || tag.startsWith("pt_")) return "pt";
  if (tag === "en" || tag.startsWith("en-") || tag.startsWith("en_")) return "en";
  return fallback;
}

/** Build a `t(key, params)` translator for one locale. */
export function createTranslator(locale) {
  const code = resolveLocale(locale);
  const dict = DICTIONARIES[code] ?? en;
  return function t(key, params) {
    const template = dict[key] ?? en[key] ?? key;
    if (params === undefined || params === null) return template;
    return template.replace(/\{(\w+)\}/g, (match, name) =>
      Object.prototype.hasOwnProperty.call(params, name) && params[name] !== undefined
        ? String(params[name])
        : match,
    );
  };
}
