// node --test tests/*.node.mjs — source checks that need no browser.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const app = fileURLToPath(new URL("../src/app", import.meta.url));
const files = readdirSync(app, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));

// Routes style themselves: no route may import another route's CSS module.
test("no cross-route stylesheet imports", () => {
  const offenders = files.filter((file) => /from\s+["']\.\.\/[^"']*\.module\.css["']/.test(readFileSync(file, "utf8")));
  assert.deepEqual(offenders, []);
});

const src = fileURLToPath(new URL("../src", import.meta.url));
const components = readdirSync(src, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".tsx"))
  .map((entry) => join(entry.parentPath, entry.name));

// A misspelled class is silently "undefined" in the page (the error page's title had no size for that reason).
test("every CSS module class used in a component exists", () => {
  const missing = components.flatMap((file) => {
    const code = readFileSync(file, "utf8");
    return [...code.matchAll(/import (\w+) from "([^"]+\.module\.css)"/g)].flatMap(([, name, path]) => {
      const css = readFileSync(path.startsWith("@/") ? join(src, path.slice(2)) : join(dirname(file), path), "utf8");
      return [...code.matchAll(new RegExp(`\\b${name}\\.(\\w+)`, "g"))]
        .filter(([, cls]) => !new RegExp(`\\.${cls}\\b`).test(css))
        .map(([used]) => `${file}: ${used}`);
    });
  });
  assert.deepEqual(missing, []);
});

// next/font/google logs "Failed to find font override values" and ships no fallback when a family is missing from Next's
// metrics table (Google Sans and Google Sans Flex are). Such a family must be a local file with a measured fallback instead.
test("every font has a metric-adjusted fallback", () => {
  const { calculateSizeAdjustValues } = createRequire(import.meta.url)("next/dist/server/font-utils.js");
  const layout = readFileSync(join(src, "app/layout.tsx"), "utf8");
  const google = /import \{ ([^}]+) \} from "next\/font\/google"/.exec(layout)[1].split(", ");
  for (const family of google) assert.doesNotThrow(() => calculateSizeAdjustValues(family.replaceAll("_", " ")), family);
  const css = readFileSync(join(src, "app/globals.css"), "utf8");
  for (const [token, fallback] of [["--f-display", "Google Sans Flex Fallback"], ["--f-ui", "Google Sans Fallback"]]) {
    assert.match(css, new RegExp(`${token}: var\\(--font-\\w+\\), "${fallback}"`));
    assert.match(css, new RegExp(`font-family: "${fallback}";[^}]*size-adjust`));
  }
});
