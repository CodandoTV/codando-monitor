/**
 * Client plugin body: register the dashboard panel and its sidebar entry.
 *
 * This module is the only place that talks to Cordis slots and locale; the UI
 * and domain modules stay framework-plumbing free.
 */
import { NS } from "./config.js";
import { en } from "./locales/en.js";
import { pt } from "./locales/pt.js";
import { PanelIcon } from "./ui/PanelIcon.js";
import { MonitorPanel } from "./ui/MonitorPanel.js";

/** Required services: the slot registry and dictionaries. */
export const inject = ["slots", "locale"];

export function apply(ctx) {
  const t = ctx.locale.bind(NS);
  ctx.effect(
    () => ctx.locale.register(NS, { en, pt }),
    "codando-monitor: dictionaries"
  );
  ctx.slots.inject("sidebar.panellist", () =>
    ctx.slots.register(
      {
        name: "sidebar.panellist",
        id: "codando-monitor",
        order: 40,
        locale: NS,
        label: () => t("panel.label"),
        inject: () => ({ t }),
      },
      PanelIcon
    )
  );
  ctx.slots.inject("main", () =>
    ctx.slots.register(
      {
        name: "main",
        key: "codando-monitor",
        locale: NS,
        inject: () => ({ t }),
      },
      MonitorPanel
    )
  );
}
