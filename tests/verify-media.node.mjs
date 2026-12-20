// node --test tests/verify-media.node.mjs — the media check must work from any cwd and in paths with spaces/Unicode.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/verify-media.mjs", import.meta.url));

function fixture(files) {
  const base = mkdtempSync(join(tmpdir(), "ak media "));
  const root = join(base, "Portfólio with spaces");
  mkdirSync(join(root, "scripts"), { recursive: true });
  mkdirSync(join(root, "public", "work", "album one"), { recursive: true });
  copyFileSync(script, join(root, "scripts", "verify-media.mjs"));
  const entries = Object.entries(files).map(([path, content]) => {
    writeFileSync(join(root, ...path.split("/")), content);
    return { path, bytes: Buffer.byteLength(content), sha256: createHash("sha256").update(content).digest("hex") };
  });
  writeFileSync(join(root, "scripts", "media-inventory.json"), JSON.stringify({ files: entries }));
  return { base, root };
}

const run = (root) => {
  try {
    return { code: 0, out: execFileSync(process.execPath, [join(root, "scripts", "verify-media.mjs")], { cwd: tmpdir(), encoding: "utf8" }) };
  } catch (error) {
    return { code: error.status, out: String(error.stdout) };
  }
};

test("passes for untouched media in a path with spaces and Unicode, from another cwd", () => {
  const { base, root } = fixture({ "public/work/album one/photo 01.jpg": "original" });
  try {
    const result = run(root);
    assert.equal(result.code, 0, result.out);
    assert.match(result.out, /1 originals checked, 0 problem/);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test("reports changed, missing and unlisted files", () => {
  const { base, root } = fixture({ "public/work/album one/a.jpg": "a", "public/work/album one/b.jpg": "b" });
  try {
    writeFileSync(join(root, "public", "work", "album one", "a.jpg"), "edited");
    rmSync(join(root, "public", "work", "album one", "b.jpg"));
    writeFileSync(join(root, "public", "work", "album one", "c.jpg"), "new");
    const result = run(root);
    assert.equal(result.code, 1);
    assert.match(result.out, /CHANGED  public\/work\/album one\/a\.jpg/);
    assert.match(result.out, /MISSING  public\/work\/album one\/b\.jpg/);
    assert.match(result.out, /UNLISTED public\/work\/album one\/c\.jpg/);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
