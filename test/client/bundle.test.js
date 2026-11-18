import assert from "node:assert/strict";
import test from "node:test";

/**
 * The generated `lib/client.js` is a classic loader bundle, not an ES module.
 * Installing a fake `window.__ModuleLoader__` lets Node execute its top-level
 * registration and materialize the factory exactly as the browser would.
 */
const registrations = [];
globalThis.window = {
  __ModuleLoader__: {
    load: (registration) => registrations.push(registration),
  },
};

await import("../../lib/client.js");

const fakeReact = {
  createElement: () => null,
  useState: (initial) => [typeof initial === "function" ? initial() : initial, () => {}],
  useEffect: () => {},
  useLayoutEffect: () => {},
  useMemo: (factory) => factory(),
  useRef: (value) => ({ current: value ?? null }),
  useCallback: (callback) => callback,
};

/** Materialize the one registered package with fake platform modules. */
function materialize() {
  return registrations[0].factory((specifier) => {
    if (specifier === "react") return fakeReact;
    throw new Error(`unexpected module request: ${specifier}`);
  });
}

test("the bundle registers exactly one package factory", () => {
  assert.equal(registrations.length, 1);
  assert.equal(registrations[0].id, "@codando/dsh-codando-monitor");
  assert.equal(typeof registrations[0].factory, "function");
});

test("the factory exports the client plugin contract", () => {
  const exported = materialize();

  assert.equal(typeof exported.apply, "function");
  assert.deepEqual(exported.inject, ["slots", "locale"]);
});

test("apply registers the dictionaries and both slots", () => {
  const exported = materialize();
  const events = [];

  const ctx = {
    locale: {
      bind: () => (key) => key,
      register: (namespace, dictionaries) => {
        events.push({ type: "locale", namespace, names: Object.keys(dictionaries) });
      },
    },
    effect: (callback) => callback(),
    slots: {
      inject: (name, callback) => callback(),
      register: (metadata, component) => {
        events.push({
          type: "slot",
          name: metadata.name,
          id: metadata.id ?? metadata.key,
          order: metadata.order,
          component,
        });
      },
    },
  };

  exported.apply(ctx);

  assert.deepEqual(events[0], {
    type: "locale",
    namespace: "codando-monitor",
    names: ["en", "pt"],
  });
  assert.equal(events[1].type, "slot");
  assert.equal(events[1].name, "sidebar.panellist");
  assert.equal(events[1].id, "codando-monitor");
  assert.equal(events[1].order, 40);
  assert.equal(typeof events[1].component, "function");
  assert.equal(events[2].type, "slot");
  assert.equal(events[2].name, "main");
  assert.equal(events[2].id, "codando-monitor");
  assert.equal(typeof events[2].component, "function");
});
