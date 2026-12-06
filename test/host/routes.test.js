import assert from "node:assert/strict";
import test from "node:test";
import { apply, inject, name } from "../../lib/index.js";
import { json, registerRoutes, routes, wantsRefresh } from "../../lib/routes.js";

test("the host entry exposes the DSH plugin contract", () => {
  assert.equal(name, "codando-monitor");
  assert.deepEqual(inject, ["connection"]);
});

test("routes are the four exact monitor endpoints", () => {
  assert.deepEqual(
    routes.map((route) => route.path),
    [
      "/api/codando-monitor/snapshot",
      "/api/codando-monitor/contributors",
      "/api/codando-monitor/releases",
      "/api/codando-monitor/activity",
    ],
  );
  for (const route of routes) {
    assert.equal(typeof route.load, "function");
  }
});

test("registerRoutes registers one buffered GET handler per route", () => {
  const registered = [];
  const scope = {
    effect: (callback) => callback(),
    connection: {
      fetch: {
        register: (route) => {
          registered.push(route);
          return () => {};
        },
      },
    },
  };

  registerRoutes(scope);

  assert.deepEqual(
    registered.map((route) => route.path),
    routes.map((route) => route.path),
  );
  for (const route of registered) {
    assert.deepEqual(route.methods, ["GET"]);
    assert.equal(route.requestBody, "buffered");
    assert.equal(typeof route.fetch, "function");
  }
});

test("apply wires registerRoutes through the connection injection", () => {
  const registered = [];
  const scope = {
    effect: (callback) => callback(),
    connection: {
      fetch: {
        register: (route) => {
          registered.push(route);
          return () => {};
        },
      },
    },
  };

  apply({
    inject: (dependencies, callback) => {
      assert.deepEqual(dependencies, ["connection"]);
      callback(scope);
    },
  });

  assert.equal(registered.length, routes.length);
});

test("json serializes a status, JSON content type, and no-store caching", async () => {
  const response = json({ ok: true });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { ok: true });

  const failure = json({ ok: false, error: "boom" }, 503);
  assert.equal(failure.status, 503);
  assert.deepEqual(await failure.json(), { ok: false, error: "boom" });
});

test("wantsRefresh accepts only refresh=1", () => {
  assert.equal(wantsRefresh(new Request("http://localhost/api/codando-monitor/snapshot?refresh=1")), true);
  assert.equal(wantsRefresh(new Request("http://localhost/api/codando-monitor/snapshot?refresh=0")), false);
  assert.equal(wantsRefresh(new Request("http://localhost/api/codando-monitor/snapshot")), false);
});
