import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const templatePath = path.join(root, "index.template.html");
const outputPath = path.join(root, "index.html");
const template = await readFile(templatePath, "utf8");
const includePattern = /<!-- @include: (partials\/[A-Za-z0-9._/-]+) -->/g;
const matches = [...template.matchAll(includePattern)];

if (matches.length !== 8) {
  throw new Error(`Expected 8 HTML partials, found ${matches.length}.`);
}

let output = template;
for (const match of matches) {
  const relativePath = match[1];
  if (relativePath.split("/").includes("..")) {
    throw new Error(`Invalid partial path: ${relativePath}`);
  }
  const partial = await readFile(path.join(root, relativePath), "utf8");
  output = output.replace(match[0], partial);
}

if (output.includes("@include:")) {
  throw new Error("Unresolved HTML include directive remains.");
}

if (process.argv.includes("--check")) {
  const current = await readFile(outputPath, "utf8");
  if (current !== output) {
    throw new Error("index.html is out of date. Run: node tools/build-html.mjs");
  }
  process.stdout.write("HTML assembly check passed. index.html is up to date.\n");
} else {
  await writeFile(outputPath, output, "utf8");
  process.stdout.write("HTML assembled successfully into index.html.\n");
}
