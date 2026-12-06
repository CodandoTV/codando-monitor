/**
 * The HTTP boundary.
 *
 * Four exact Fetch routes answer the browser panel. `?refresh=1` bypasses the
 * in-memory cache. A total `gh` failure answers 503 with a diagnostic instead
 * of an empty dashboard.
 */
import { messageOf } from "./errors.js";
import { activity, contributors, releases, snapshot } from "./service/monitor.js";

/** The routes this plugin owns, in registration order. */
export const routes = [
  {
    path: "/api/codando-monitor/snapshot",
    load: (force) => snapshot(force),
  },
  {
    path: "/api/codando-monitor/contributors",
    load: (force) => contributors(force),
  },
  {
    path: "/api/codando-monitor/releases",
    load: (force) => releases(force),
  },
  {
    path: "/api/codando-monitor/activity",
    load: (force) => activity(force),
  },
];

/** One JSON response the browser can cache-control itself. */
export function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

/** Read the refresh flag of one route request. */
export function wantsRefresh(request) {
  return new URL(request.url).searchParams.get("refresh") === "1";
}

/** Register every route on the shared /api bridge. */
export function registerRoutes(scope) {
  for (const route of routes) {
    scope.effect(
      () =>
        scope.connection.fetch.register({
          path: route.path,
          methods: ["GET"],
          requestBody: "buffered",
          fetch: async (request) => {
            try {
              return json(await route.load(wantsRefresh(request)));
            } catch (error) {
              return json({ ok: false, error: messageOf(error) }, 503);
            }
          },
        }),
      `codando-monitor: ${route.path}`,
    );
  }
}
