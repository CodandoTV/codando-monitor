/**
 * Standalone desktop shell around `MonitorPanel`.
 *
 * Supplies the minimal chrome DSH normally provides — locale selection and
 * theme control — while delegating the entire dashboard to `MonitorPanel`.
 */
import { h, useEffect, useMemo, useState } from "../client/react.js";
import { MonitorPanel } from "../client/ui/MonitorPanel.js";
import { PanelIcon } from "../client/ui/PanelIcon.js";
import { BUTTON, MUTED, ROW_DIVIDER } from "../client/ui/theme.js";
import { createTranslator, resolveLocale } from "./i18n.js";

const LOCALE_KEY = "codando-monitor.locale";
const THEME_KEY = "codando-monitor.theme";
const THEMES = ["system", "light", "dark"];

const SHELL_COPY = {
  en: {
    title: "CodandoTV Monitor",
    language: "Language",
    theme: "Theme",
    system: "Auto",
    light: "Light",
    dark: "Dark",
  },
  pt: {
    title: "CodandoTV Monitor",
    language: "Idioma",
    theme: "Tema",
    system: "Auto",
    light: "Claro",
    dark: "Escuro",
  },
};

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

function initialLocale() {
  const saved = readStorage(LOCALE_KEY);
  if (saved === "en" || saved === "pt") return saved;
  const browserLang =
    typeof navigator !== "undefined" ? navigator.language : "en";
  return resolveLocale(browserLang);
}

function initialTheme() {
  const saved = readStorage(THEME_KEY);
  return THEMES.includes(saved) ? saved : "system";
}

function SegmentedToggle({ label, options, value, onChange }) {
  return h(
    "div",
    {
      role: "group",
      "aria-label": label,
      style: {
        display: "inline-flex",
        alignItems: "center",
        borderRadius: 8,
        border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
        padding: 2,
        gap: 2,
      },
    },
    ...options.map((option) => {
      const active = option.value === value;
      return h(
        "button",
        {
          key: option.value,
          type: "button",
          "aria-pressed": active,
          onClick: () => onChange(option.value),
          style: {
            ...BUTTON,
            border: "none",
            padding: "3px 8px",
            fontSize: 11.5,
            borderRadius: 6,
            fontWeight: active ? 600 : 400,
            background: active
              ? "color-mix(in srgb, currentColor 14%, transparent)"
              : "transparent",
            opacity: active ? 1 : 0.72,
          },
        },
        option.label,
      );
    }),
  );
}

export function App() {
  const [locale, setLocale] = useState(initialLocale);
  const [theme, setTheme] = useState(initialTheme);

  const t = useMemo(() => createTranslator(locale), [locale]);
  const copy = SHELL_COPY[locale] ?? SHELL_COPY.en;

  useEffect(() => {
    writeStorage(LOCALE_KEY, locale);
    document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
  }, [locale]);

  useEffect(() => {
    writeStorage(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        minHeight: 0,
      },
    },
    h(
      "nav",
      {
        "aria-label": copy.title,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
          padding: "8px 20px",
          borderBottom: ROW_DIVIDER,
          background: "color-mix(in srgb, currentColor 3%, transparent)",
          flexShrink: 0,
        },
      },
      h(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 8 } },
        h(PanelIcon, { size: 16 }),
        h("span", { style: { fontSize: 13, fontWeight: 600 } }, copy.title),
      ),
      h(
        "div",
        {
          style: {
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          },
        },
        h(
          "div",
          { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
          h("span", { style: { ...MUTED, fontSize: 11.5 } }, copy.language),
          h(SegmentedToggle, {
            label: copy.language,
            value: locale,
            onChange: setLocale,
            options: [
              { value: "en", label: "EN" },
              { value: "pt", label: "PT" },
            ],
          }),
        ),
        h(
          "div",
          { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
          h("span", { style: { ...MUTED, fontSize: 11.5 } }, copy.theme),
          h(SegmentedToggle, {
            label: copy.theme,
            value: theme,
            onChange: setTheme,
            options: [
              { value: "system", label: copy.system },
              { value: "light", label: copy.light },
              { value: "dark", label: copy.dark },
            ],
          }),
        ),
      ),
    ),
    h(
      "main",
      { style: { flex: 1, minHeight: 0, overflow: "hidden" } },
      h(MonitorPanel, { t }),
    ),
  );
}
