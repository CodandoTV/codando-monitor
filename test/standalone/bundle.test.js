import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const bundlePath = path.join(root, "lib/standalone/app.js");

test("standalone desktop bundle exists and is self-contained for offline browsers", async () => {
  const source = await readFile(bundlePath, "utf8");
  assert.ok(source.length > 10_000, "expected React + dashboard bundle to be populated");
  assert.equal(
    /\brequire\(["']react["']\)/.test(source),
    false,
    "standalone bundle must inline React instead of calling require('react')",
  );
  assert.match(source, /codando-monitor\.locale/);
  assert.match(source, /codando-monitor\.theme/);
});
