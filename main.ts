// Boost X entry: validates POSTS.json and copies it to the output directory.
// Node 22+, standard library only, no network. Deterministic: same input,
// same output and same stdout on every run.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  console.error('POSTS.json must be {"posts": [...]}');
  process.exit(1);
}
if (data.posts.length < 1 || data.posts.length > 4) {
  console.error("POSTS.json must name 1 to 4 posts");
  process.exit(1);
}
const pattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15}\/status|i\/web\/status)\/\d+$/;
for (const url of data.posts) {
  if (typeof url !== "string" || !pattern.test(url)) {
    console.error(`not an X post address: ${url}`);
    process.exit(1);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  console.error("POSTS.json posts must be distinct");
  process.exit(1);
}

const out = JSON.stringify({ posts: data.posts }, null, 2) + "\n";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), out);
console.log(out.trim());
