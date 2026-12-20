// Verifies every original in scripts/media-inventory.json is still byte-for-byte identical.
// Usage: node scripts/verify-media.mjs   (exit 1 on any missing, changed or unlisted media file)
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Z]:)/i, "$1");
const inventory = JSON.parse(readFileSync(join(root, "scripts/media-inventory.json"), "utf8"));
const MEDIA = /\.(jpe?g|png|webp|avif|gif|mp4|mov|webm)$/i;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const onDisk = new Set(
  walk(join(root, "public"))
    .filter((f) => MEDIA.test(f))
    .map((f) => relative(root, f).split(sep).join("/")),
);

const problems = [];
for (const entry of inventory.files) {
  if (!onDisk.delete(entry.path)) {
    problems.push(`MISSING  ${entry.path}`);
    continue;
  }
  const bytes = readFileSync(join(root, entry.path));
  const sha = createHash("sha256").update(bytes).digest("hex");
  if (bytes.length !== entry.bytes || sha !== entry.sha256) problems.push(`CHANGED  ${entry.path}`);
}
// Derived variants are allowed only outside the original directories; flag anything new so it is reviewed.
for (const extra of onDisk) problems.push(`UNLISTED ${extra}`);

console.log(`${inventory.files.length} originals checked, ${problems.length} problem(s).`);
for (const p of problems) console.log(p);
process.exit(problems.length ? 1 : 0);
