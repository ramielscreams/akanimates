// Verifies every original in scripts/media-inventory.json is still byte-for-byte identical.
// Usage: node scripts/verify-media.mjs   (exit 1 on any missing, changed or unlisted media file)
// The project root is resolved from this file, so the working directory and path characters do not matter.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const inventory = JSON.parse(readFileSync(join(root, "scripts", "media-inventory.json"), "utf8"));
const MEDIA = /\.(jpe?g|png|webp|avif|gif|mp4|mov|webm)$/i;

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });

// Inventory paths are POSIX-style ("public/work/..."); compare in that form on every OS.
const onDisk = new Set(
  walk(join(root, "public"))
    .filter((file) => MEDIA.test(file))
    .map((file) => relative(root, file).split(sep).join("/")),
);

const problems = [];
for (const entry of inventory.files) {
  if (!onDisk.delete(entry.path)) {
    problems.push(`MISSING  ${entry.path}`);
    continue;
  }
  const bytes = readFileSync(join(root, ...entry.path.split("/")));
  const sha = createHash("sha256").update(bytes).digest("hex");
  if (bytes.length !== entry.bytes || sha !== entry.sha256) problems.push(`CHANGED  ${entry.path}`);
}
// Derived variants are allowed only outside the original directories; flag anything new so it is reviewed.
for (const extra of onDisk) problems.push(`UNLISTED ${extra}`);

console.log(`${inventory.files.length} originals checked, ${problems.length} problem(s).`);
for (const problem of problems) console.log(problem);
process.exit(problems.length ? 1 : 0);
