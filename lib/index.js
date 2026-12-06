/**
 * CodandoTV GitHub monitor — Host half.
 *
 * Reads the organization through the GitHub CLI that is already signed in on
 * this machine (`gh`), so the plugin never stores a token itself. Four exact
 * Fetch routes answer the browser panel:
 *
 *   GET /api/codando-monitor/snapshot      organization, repos, stars, open issues
 *   GET /api/codando-monitor/contributors  unique contributors across the org
 *   GET /api/codando-monitor/releases      newest releases across the org
 *   GET /api/codando-monitor/activity      recent commits across the org
 *
 * The implementation is split by responsibility:
 *
 *   config.js        tunables
 *   data/            gh process adapter, cache, normalized GitHub reads
 *   domain/          pure projections onto the panel payloads
 *   service/         cache + failure policy wiring
 *   routes.js        Fetch routes and JSON responses
 */
import { registerRoutes } from "./routes.js";

export const name = "codando-monitor";
export const inject = ["connection"];

/** Register both exact Fetch routes on the shared /api bridge. */
export function apply(ctx) {
  ctx.inject(["connection"], registerRoutes);
}
