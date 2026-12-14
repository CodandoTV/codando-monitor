/**
 * The share card: an editable draft of a generated message with
 * copy-to-clipboard and open-in-network actions. The copy stays in Portuguese
 * because the messages themselves are pt-br; the surrounding controls follow
 * the GUI language through `t`.
 *
 * WhatsApp renders this card on demand with the default props. The LinkedIn
 * panel keeps one mounted and passes its own title, hint, accent, and generate
 * action.
 */
import { h, useEffect, useRef, useState } from "../react.js";
import { BUTTON, CARD, MUTED } from "./theme.js";

/** Copy through the async clipboard, with a legacy fallback for old browsers. */
async function copyText(text) {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard?.writeText !== undefined
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the textarea approach when permission is denied.
    }
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "-1000px";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand("copy");
  area.remove();
  if (!copied) throw new Error("copy failed");
}

export function MessageCard({
  t,
  text,
  onChange,
  onClose,
  title = t("message.title"),
  hint = t("message.hint"),
  openHref,
  openLabel = t("message.whatsapp"),
  accent = "#25d366",
  rows = 12,
  onGenerate,
  generating = false,
  onClear,
  clearLabel = t("message.close"),
  closeLabel = t("message.close"),
  emptyHint,
  generateLabel = "Generate",
  regenerateLabel = "Regenerate",
}) {
  const [status, setStatus] = useState("idle");
  const timer = useRef(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const flash = (next) => {
    setStatus(next);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2500);
  };

  const copy = async () => {
    try {
      await copyText(text);
      flash("copied");
    } catch {
      flash("failed");
    }
  };

  const hasText = text !== "";
  const showEditor = hasText || onGenerate === undefined;
  const href = openHref ?? `https://wa.me/?text=${encodeURIComponent(text)}`;

  return h(
    "section",
    {
      style: {
        ...CARD,
        borderColor: `color-mix(in srgb, ${accent} 45%, transparent)`,
        background: `color-mix(in srgb, ${accent} 6%, transparent)`,
      },
      "aria-label": title,
    },
    h(
      "div",
      {
        style: {
          display: "flex",
          alignItems: "baseline",
          gap: 10,
          flexWrap: "wrap",
        },
      },
      h("h2", { style: { margin: 0, fontSize: 14.5, fontWeight: 650 } }, title),
      h("span", { style: { ...MUTED, fontSize: 12.5 } }, hint),
      h(
        "div",
        {
          style: {
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "wrap",
          },
        },
        onGenerate === undefined
          ? null
          : h(
              "button",
              {
                type: "button",
                onClick: onGenerate,
                disabled: generating,
                style: { ...BUTTON, opacity: generating ? 0.55 : 1 },
              },
              hasText ? regenerateLabel : generateLabel,
            ),
        onClear === undefined || !hasText
          ? null
          : h(
              "button",
              {
                type: "button",
                onClick: onClear,
                style: {
                  ...BUTTON,
                  padding: "3px 9px",
                  fontSize: 11.5,
                  background: "transparent",
                },
              },
              clearLabel,
            ),
        onClose === undefined
          ? null
          : h(
              "button",
              {
                type: "button",
                onClick: onClose,
                style: {
                  ...BUTTON,
                  padding: "3px 9px",
                  fontSize: 11.5,
                  background: "transparent",
                },
              },
              closeLabel,
            ),
      ),
    ),
    showEditor
      ? h("textarea", {
          value: text,
          onChange: (event) => onChange(event.target.value),
          spellCheck: false,
          rows,
          "aria-label": title,
          style: {
            marginTop: 10,
            width: "100%",
            boxSizing: "border-box",
            resize: "vertical",
            fontFamily: "inherit",
            fontSize: 13,
            lineHeight: 1.6,
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid color-mix(in srgb, currentColor 18%, transparent)",
            background: "color-mix(in srgb, currentColor 4%, transparent)",
            color: "inherit",
          },
        })
      : emptyHint === undefined
        ? null
        : h(
            "div",
            { style: { ...MUTED, fontSize: 12.5, marginTop: 10 } },
            emptyHint,
          ),
    showEditor
      ? h(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
              marginTop: 10,
            },
          },
          h(
            "button",
            { type: "button", onClick: copy, style: BUTTON },
            status === "copied" ? t("message.copied") : t("message.copy"),
          ),
          h(
            "a",
            {
              href,
              target: "_blank",
              rel: "noreferrer",
              style: {
                ...BUTTON,
                display: "inline-block",
                textDecoration: "none",
              },
            },
            openLabel,
          ),
          status === "failed"
            ? h(
                "span",
                { style: { ...MUTED, fontSize: 12 } },
                t("message.copyFailed"),
              )
            : null,
        )
      : null,
  );
}
