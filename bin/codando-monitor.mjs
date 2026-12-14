#!/usr/bin/env node
/**
 * CodandoTV Monitor — local desktop app launcher.
 *
 * Starts the loopback Node server on 127.0.0.1 and opens the dashboard in a
 * chromeless browser app window (falling back to the default browser). If an
 * instance is already listening on the target port, it opens the window
 * against the existing server instead of failing.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import {
  DEFAULT_HOST,
  DEFAULT_PORT,
  HEALTH_PATH,
  startMonitorServer,
} from "../lib/server.js";

function parseArgs(argv) {
  const options = {
    port: process.env.PORT ? Number(process.env.PORT) : DEFAULT_PORT,
    explicitPort: Boolean(process.env.PORT),
    open: true,
    appMode: true,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--no-open") {
      options.open = false;
    } else if (arg === "--browser") {
      options.appMode = false;
    } else if (arg === "--port" || arg === "-p") {
      const value = Number(argv[i + 1]);
      if (!Number.isInteger(value) || value < 0 || value > 65535) {
        throw new Error(`Invalid port: ${argv[i + 1] ?? ""}`);
      }
      options.port = value;
      options.explicitPort = true;
      i += 1;
    } else if (arg.startsWith("--port=")) {
      const value = Number(arg.slice("--port=".length));
      if (!Number.isInteger(value) || value < 0 || value > 65535) {
        throw new Error(`Invalid port: ${arg}`);
      }
      options.port = value;
      options.explicitPort = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return options;
}

function printHelp() {
  console.log(`CodandoTV Monitor — local desktop app

Usage:
  codando-monitor [options]

Options:
  -p, --port <port>  Port on 127.0.0.1 (default: ${DEFAULT_PORT}, or PORT env)
  --browser          Open in a normal browser tab instead of an app window
  --no-open          Start the server without opening a window
  -h, --help         Show this help
`);
}

/** Check whether an existing codando-monitor server is already running there. */
async function isMonitorRunning(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 400);
  try {
    const response = await fetch(`${url}${HEALTH_PATH}`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
    });
    if (!response.ok) return false;
    const body = await response.json().catch(() => null);
    return body?.ok === true && body?.app === "codando-monitor";
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** Find a Chromium-based browser executable that supports `--app=<url>`. */
function findAppBrowser() {
  if (process.platform === "darwin") {
    const candidates = [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Vivaldi.app/Contents/MacOS/Vivaldi",
    ];
    return candidates.find((candidate) => existsSync(candidate)) ?? null;
  }

  if (process.platform === "win32") {
    const roots = [
      process.env.LOCALAPPDATA,
      process.env.PROGRAMFILES,
      process.env["PROGRAMFILES(X86)"],
    ].filter(Boolean);
    const suffixes = [
      "Google\\Chrome\\Application\\chrome.exe",
      "Microsoft\\Edge\\Application\\msedge.exe",
      "BraveSoftware\\Brave-Browser\\Application\\brave.exe",
    ];
    for (const root of roots) {
      for (const suffix of suffixes) {
        const candidate = path.join(root, suffix);
        if (existsSync(candidate)) return candidate;
      }
    }
    return null;
  }

  const linuxCandidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/brave-browser",
    "/usr/bin/microsoft-edge",
  ];
  return linuxCandidates.find((candidate) => existsSync(candidate)) ?? null;
}

function spawnDetached(command, args) {
  const child = spawn(command, args, {
    detached: true,
    stdio: "ignore",
  });
  child.on("error", () => {
    // Non-fatal: the URL is already printed to stdout for manual opening.
  });
  child.unref();
}

function openDesktopWindow(url, appMode) {
  if (appMode) {
    const browser = findAppBrowser();
    if (browser !== null) {
      spawnDetached(browser, [`--app=${url}`, "--new-window"]);
      return "app";
    }
  }

  if (process.platform === "darwin") {
    spawnDetached("open", [url]);
  } else if (process.platform === "win32") {
    spawnDetached("cmd", ["/c", "start", "", url]);
  } else {
    spawnDetached("xdg-open", [url]);
  }
  return "browser";
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const candidateUrl = `http://${DEFAULT_HOST}:${options.port}`;
  if (options.port > 0 && (await isMonitorRunning(candidateUrl))) {
    console.log(`CodandoTV Monitor is already running at ${candidateUrl}`);
    if (options.open) openDesktopWindow(candidateUrl, options.appMode);
    return;
  }

  let started;
  try {
    started = await startMonitorServer({
      host: DEFAULT_HOST,
      port: options.port,
    });
  } catch (error) {
    if (error?.code === "EADDRINUSE" && !options.explicitPort) {
      started = await startMonitorServer({ host: DEFAULT_HOST, port: 0 });
    } else {
      throw error;
    }
  }

  console.log(`CodandoTV Monitor running at ${started.url}`);
  console.log("Press Ctrl+C to stop.");

  if (options.open) {
    const mode = openDesktopWindow(started.url, options.appMode);
    if (mode === "app") {
      console.log("Opened in standalone app window.");
    }
  }

  const shutdown = () => {
    started.server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
