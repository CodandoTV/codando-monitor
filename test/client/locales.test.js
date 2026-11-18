import assert from "node:assert/strict";
import test from "node:test";
import { en } from "../../src/client/locales/en.js";
import { pt } from "../../src/client/locales/pt.js";

test("English and Portuguese dictionaries expose the same keys", () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(pt).sort());
});

test("no dictionary entry is empty", () => {
  for (const [key, value] of [...Object.entries(en), ...Object.entries(pt)]) {
    assert.equal(typeof value, "string", `${key} must be a string`);
    assert.ok(value.length > 0, `${key} must not be empty`);
  }
});
