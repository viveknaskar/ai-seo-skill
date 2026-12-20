#!/usr/bin/env node
// Repo-only dev check (not shipped in the skill): validates ai-seo/checks/*.md.
// Usage: node scripts/check-catalogue.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED = ["Scope", "Weight", "Effort", "Needs raw HTML", "Test", "Pass", "Fail", "Why it matters", "Fix", "Source"];
const ALLOWED = {
  Scope: ["per page", "site"],
  Effort: ["low", "medium", "high"],
  "Needs raw HTML": ["yes", "no"],
};
const WEIGHTS = ["1", "2", "3", "5"];
const HEADING = /^### ([A-Z]{3})-(\d{2}) · \S.*$/;

/** Returns a list of error strings for one catalogue file. */
export function validateCatalogue(text, fileName) {
  const area = basename(fileName, ".md").toUpperCase();
  const errors = [];
  const blocks = text.split(/^(?=### )/m).filter((b) => b.startsWith("### "));
  if (blocks.length === 0) return [`${fileName}: no checks found`];

  for (const block of blocks) {
    const [heading, ...lines] = block.trimEnd().split("\n");
    const m = heading.match(HEADING);
    if (!m) {
      errors.push(`${fileName}: bad check heading "${heading}" (want "### ${area}-NN · Title")`);
      continue;
    }
    const id = `${m[1]}-${m[2]}`;
    if (m[1] !== area) errors.push(`${fileName} ${id}: id prefix must be ${area}`);

    const fields = {};
    for (const line of lines) {
      const f = line.match(/^([A-Za-z ]+): (.+)$/);
      if (f) fields[f[1]] = f[2].trim();
    }
    for (const name of REQUIRED) {
      if (!fields[name]) errors.push(`${fileName} ${id}: missing field ${name}`);
    }
    if (fields.Weight && !WEIGHTS.includes(fields.Weight)) {
      errors.push(`${fileName} ${id}: Weight must be 1, 2, 3 or 5 (got ${fields.Weight})`);
    }
    for (const [name, values] of Object.entries(ALLOWED)) {
      if (fields[name] && !values.includes(fields[name])) {
        errors.push(`${fileName} ${id}: ${name} must be one of ${values.join(", ")} (got ${fields[name]})`);
      }
    }
  }
  return errors;
}

/** Validates several [fileName, text] pairs and also checks ids are unique across them. */
export function validateAll(files) {
  const errors = [];
  const seen = new Set();
  for (const [fileName, text] of files) {
    errors.push(...validateCatalogue(text, fileName));
    for (const m of text.matchAll(/^### ([A-Z]{3}-\d{2}) · /gm)) {
      if (seen.has(m[1])) errors.push(`duplicate id ${m[1]}`);
      seen.add(m[1]);
    }
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "ai-seo", "checks");
  const names = readdirSync(dir).filter((n) => n.endsWith(".md")).sort();
  const errors = validateAll(names.map((n) => [n, readFileSync(join(dir, n), "utf8")]));
  if (names.length === 0) errors.push("no catalogue files in ai-seo/checks");
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  const count = names.reduce((n, f) => n + (readFileSync(join(dir, f), "utf8").match(/^### /gm) || []).length, 0);
  console.log(`catalogue ok: ${count} checks in ${names.join(", ")}`);
}
