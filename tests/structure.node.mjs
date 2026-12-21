// node --test tests/*.node.mjs — routes style themselves: no route may import another route's CSS module.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const app = fileURLToPath(new URL("../src/app", import.meta.url));
const files = readdirSync(app, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));

test("no cross-route stylesheet imports", () => {
  const offenders = files.filter((file) => /from\s+["']\.\.\/[^"']*\.module\.css["']/.test(readFileSync(file, "utf8")));
  assert.deepEqual(offenders, []);
});
