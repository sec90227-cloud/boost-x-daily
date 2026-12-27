// Boost X submission helper.
// Reads POSTS.json next to this file, validates that it contains
// 1 to 4 X post URLs, then writes the same JSON to the output
// directory and prints it. No network access is used.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const inputPath = join(here, "POSTS.json");

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(inputPath, "utf8");
} catch {
  fail(`cannot read ${inputPath}`);
}

let data: unknown;
try {
  data = JSON.parse(raw!);
} catch {
  fail("POSTS.json is not valid JSON");
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail('POSTS.json must be an object like {"posts": [...]}');
}

const posts = (data as { posts?: unknown }).posts;

if (!Array.isArray(posts)) {
  fail('"posts" must be an array');
}

if (posts.length < 1 || posts.length > 4) {
  fail(`"posts" must contain 1 to 4 entries, got ${posts.length}`);
}

const urlPattern =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:[A-Za-z0-9_]{1,15}\/status\/[0-9]+|i\/web\/status\/[0-9]+)$/;

for (const post of posts) {
  if (typeof post !== "string") {
    fail("every entry in \"posts\" must be a string");
  }
  if (!urlPattern.test(post)) {
    fail(`invalid X post URL: ${post}`);
  }
}

if (new Set(posts).size !== posts.length) {
  fail('"posts" must not contain duplicates');
}

const output = JSON.stringify({ posts }, null, 2);
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), output + "\n", "utf8");

console.log(output.trim());
