/**
 * Local loopback HTTP server for the standalone desktop app.
 *
 * Serves the self-contained React dashboard bundle, Web App Manifest, vector
 * icon, health endpoint (for single-instance detection), and the exact four
 * monitor API routes from `lib/routes.js`. Zero runtime dependencies.
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { messageOf } from "./errors.js";
import { routes as defaultRoutes } from "./routes.js";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const defaultBundlePath = path.join(rootDir, "lib/standalone/app.js");

export const DEFAULT_HOST = "127.0.0.1";
export const DEFAULT_PORT = 4317;
export const HEALTH_PATH = "/api/codando-monitor/health";

/** Vector app icon reusing the GitHub mark inside a rounded tile. */
export const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="14" fill="#0d1117"/>
  <g transform="translate(14 14) scale(2.25)" fill="#f0f6fc">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
  </g>
</svg>
`;

/** HTML shell with anti-flash theme initialization and system light/dark styling. */
export function renderHtml(title = "CodandoTV Monitor") {
  return `<!doctype html>
<html lang="en" data-theme="system">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0d1117">
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="/icon.svg">
  <link rel="manifest" href="/manifest.webmanifest">
  <script>
    (function () {
      try {
        var saved = localStorage.getItem("codando-monitor.theme");
        if (saved === "light" || saved === "dark" || saved === "system") {
          document.documentElement.dataset.theme = saved;
        }
      } catch (e) {}
    })();
  </script>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #ffffff;
      --fg: #1f2328;
    }
    @media (prefers-color-scheme: dark) {
      :root[data-theme="system"] {
        --bg: #0d1117;
        --fg: #e6edf3;
      }
    }
    :root[data-theme="light"] {
      color-scheme: light;
      --bg: #ffffff;
      --fg: #1f2328;
    }
    :root[data-theme="dark"] {
      color-scheme: dark;
      --bg: #0d1117;
      --fg: #e6edf3;
    }
    html, body, #root {
      height: 100%;
      margin: 0;
      padding: 0;
    }
    body {
      background: var(--bg);
      color: var(--fg);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  <script defer src="/app.js"></script>
</body>
</html>
`;
}

/** Web App Manifest enabling native "Install App" / "Add to Dock" windows. */
export function renderManifest() {
  return JSON.stringify(
    {
      name: "CodandoTV Monitor",
      short_name: "CodandoTV",
      description:
        "CodandoTV GitHub monitor: open issues, pull requests awaiting review, stars, releases, contributors, and share drafts.",
      start_url: "/",
      display: "standalone",
      background_color: "#0d1117",
      theme_color: "#0d1117",
      icons: [
        {
          src: "/icon.svg",
          sizes: "any",
          type: "image/svg+xml",
          purpose: "any",
        },
      ],
    },
    null,
    2,
  );
}

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
};

function send(res, status, contentType, body, extraHeaders = {}, headOnly = false) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "content-type": contentType,
    ...extraHeaders,
  });
  res.end(headOnly ? undefined : body);
}

function sendJson(res, status, payload, headOnly = false) {
  send(
    res,
    status,
    "application/json; charset=utf-8",
    JSON.stringify(payload),
    { "cache-control": "no-store" },
    headOnly,
  );
}

async function readVersion() {
  try {
    const raw = await readFile(path.join(rootDir, "package.json"), "utf8");
    return JSON.parse(raw).version ?? "0.0.0";
  } catch {
    return "0.0.0";
  }
}

/**
 * Create the HTTP request handler for the standalone monitor server.
 *
 * Exported separately from `createMonitorServer` so unit tests can exercise
 * routing, headers, and error codes without binding a TCP socket.
 */
export function createRequestHandler(options = {}) {
  const routeList = options.routes ?? defaultRoutes;
  const routeMap = new Map(routeList.map((route) => [route.path, route]));
  const bundlePath = options.bundlePath ?? defaultBundlePath;
  const versionPromise =
    options.version !== undefined
      ? Promise.resolve(options.version)
      : readVersion();
  const html = renderHtml();
  const manifest = renderManifest();
  let cachedBundle = null;

  return async function handleRequest(req, res) {
    const method = (req.method ?? "GET").toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      send(
        res,
        405,
        "application/json; charset=utf-8",
        JSON.stringify({ ok: false, error: "Method not allowed" }),
        { allow: "GET, HEAD", "cache-control": "no-store" },
      );
      return;
    }

    const headOnly = method === "HEAD";
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const pathname = url.pathname;

    if (pathname === "/" || pathname === "/index.html") {
      send(res, 200, "text/html; charset=utf-8", html, { "cache-control": "no-store" }, headOnly);
      return;
    }

    if (pathname === "/app.js") {
      try {
        if (cachedBundle === null || options.cacheBundle === false) {
          cachedBundle = await readFile(bundlePath, "utf8");
        }
        send(
          res,
          200,
          "text/javascript; charset=utf-8",
          cachedBundle,
          { "cache-control": "no-store" },
          headOnly,
        );
      } catch {
        sendJson(
          res,
          500,
          {
            ok: false,
            error: "Standalone bundle missing. Run `pnpm build:desktop` first.",
          },
          headOnly,
        );
      }
      return;
    }

    if (pathname === "/icon.svg") {
      send(
        res,
        200,
        "image/svg+xml; charset=utf-8",
        ICON_SVG,
        { "cache-control": "public, max-age=3600" },
        headOnly,
      );
      return;
    }

    if (pathname === "/manifest.webmanifest") {
      send(
        res,
        200,
        "application/manifest+json; charset=utf-8",
        manifest,
        { "cache-control": "no-store" },
        headOnly,
      );
      return;
    }

    if (pathname === HEALTH_PATH) {
      sendJson(
        res,
        200,
        { ok: true, app: "codando-monitor", version: await versionPromise },
        headOnly,
      );
      return;
    }

    const route = routeMap.get(pathname);
    if (route !== undefined) {
      const force = url.searchParams.get("refresh") === "1";
      try {
        const body = await route.load(force);
        sendJson(res, 200, body, headOnly);
      } catch (error) {
        sendJson(res, 503, { ok: false, error: messageOf(error) }, headOnly);
      }
      return;
    }

    sendJson(res, 404, { ok: false, error: "Not found" }, headOnly);
  };
}

/**
 * Create the local Node HTTP server without binding it yet.
 *
 * @param options - optional overrides for routes, bundlePath, and version.
 */
export function createMonitorServer(options = {}) {
  return createServer(createRequestHandler(options));
}

/** Bind the monitor server to loopback and resolve its address metadata. */
export function startMonitorServer(options = {}) {
  const host = options.host ?? DEFAULT_HOST;
  const port = options.port ?? DEFAULT_PORT;
  const server = createMonitorServer(options);

  return new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off("listening", onListening);
      reject(error);
    };
    const onListening = () => {
      server.off("error", onError);
      const address = server.address();
      const boundPort = typeof address === "object" && address !== null ? address.port : port;
      resolve({
        server,
        host,
        port: boundPort,
        url: `http://${host}:${boundPort}`,
      });
    };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(port, host);
  });
}
