import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  createRequestHandler,
  HEALTH_PATH,
} from "../../lib/server.js";

/** Invoke the Node HTTP request handler in-process without opening a socket. */
async function invoke(handler, requestPath, method = "GET") {
  let status = 200;
  let headers = {};
  let body = "";

  const res = {
    writeHead(code, nextHeaders = {}) {
      status = code;
      headers = Object.fromEntries(
        Object.entries(nextHeaders).map(([key, value]) => [key.toLowerCase(), value]),
      );
    },
    end(chunk) {
      if (chunk !== undefined && chunk !== null) {
        body += String(chunk);
      }
    },
  };

  await handler({ method, url: requestPath }, res);

  return {
    status,
    headers,
    text: body,
    json: () => JSON.parse(body),
  };
}

async function withHandler(routes, callback) {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "codando-monitor-test-"));
  const bundlePath = path.join(tempDir, "app.js");
  await writeFile(bundlePath, "console.log('standalone-test');", "utf8");

  const handler = createRequestHandler({
    routes,
    bundlePath,
    version: "9.9.9",
  });

  try {
    await callback(handler);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

test("standalone server serves HTML shell, app bundle, icon, manifest, and health", async () => {
  await withHandler([], async (handler) => {
    const htmlRes = await invoke(handler, "/");
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers["content-type"] ?? "", /^text\/html/);
    assert.equal(htmlRes.headers["x-content-type-options"], "nosniff");
    assert.match(htmlRes.text, /<script defer src="\/app\.js"><\/script>/);
    assert.match(htmlRes.text, /<link rel="manifest" href="\/manifest\.webmanifest">/);

    const jsRes = await invoke(handler, "/app.js");
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers["content-type"] ?? "", /^text\/javascript/);
    assert.equal(jsRes.text, "console.log('standalone-test');");

    const iconRes = await invoke(handler, "/icon.svg");
    assert.equal(iconRes.status, 200);
    assert.match(iconRes.headers["content-type"] ?? "", /^image\/svg\+xml/);
    assert.match(iconRes.text, /<svg/);

    const manifestRes = await invoke(handler, "/manifest.webmanifest");
    assert.equal(manifestRes.status, 200);
    assert.match(
      manifestRes.headers["content-type"] ?? "",
      /^application\/manifest\+json/,
    );
    const manifest = manifestRes.json();
    assert.equal(manifest.display, "standalone");
    assert.equal(manifest.start_url, "/");

    const healthRes = await invoke(handler, HEALTH_PATH);
    assert.equal(healthRes.status, 200);
    assert.deepEqual(healthRes.json(), {
      ok: true,
      app: "codando-monitor",
      version: "9.9.9",
    });

    const headRes = await invoke(handler, "/", "HEAD");
    assert.equal(headRes.status, 200);
    assert.equal(headRes.text, "");
  });
});

test("standalone server wires monitor routes, refresh flag, and 503 diagnostics", async () => {
  const calls = [];
  const routes = [
    {
      path: "/api/codando-monitor/snapshot",
      load: async (force) => {
        calls.push(force);
        return { ok: true, force };
      },
    },
    {
      path: "/api/codando-monitor/releases",
      load: async () => {
        throw new Error("gh auth failed");
      },
    },
  ];

  await withHandler(routes, async (handler) => {
    const cachedRes = await invoke(handler, "/api/codando-monitor/snapshot");
    assert.equal(cachedRes.status, 200);
    assert.equal(cachedRes.headers["cache-control"], "no-store");
    assert.deepEqual(cachedRes.json(), { ok: true, force: false });

    const refreshRes = await invoke(handler, "/api/codando-monitor/snapshot?refresh=1");
    assert.equal(refreshRes.status, 200);
    assert.deepEqual(refreshRes.json(), { ok: true, force: true });
    assert.deepEqual(calls, [false, true]);

    const failRes = await invoke(handler, "/api/codando-monitor/releases");
    assert.equal(failRes.status, 503);
    assert.deepEqual(failRes.json(), { ok: false, error: "gh auth failed" });
  });
});

test("standalone server rejects non-GET methods with 405 and unknown paths with 404", async () => {
  await withHandler([], async (handler) => {
    const notFound = await invoke(handler, "/api/unknown");
    assert.equal(notFound.status, 404);
    assert.deepEqual(notFound.json(), { ok: false, error: "Not found" });

    const notAllowed = await invoke(handler, "/", "POST");
    assert.equal(notAllowed.status, 405);
    assert.equal(notAllowed.headers.allow, "GET, HEAD");
  });
});
