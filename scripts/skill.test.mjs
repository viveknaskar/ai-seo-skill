import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../ai-seo/", import.meta.url);
const skill = () => readFileSync(new URL("SKILL.md", root), "utf8");

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, "SKILL.md starts with --- frontmatter ---");
  const fields = {};
  for (const line of m[1].split("\n")) {
    const f = line.match(/^(\w+): (.*)$/);
    if (f) fields[f[1]] = f[2].trim();
  }
  return fields;
}

test("frontmatter names the skill ai-seo", () => {
  assert.equal(frontmatter(skill()).name, "ai-seo");
});

test("description exists and fits the 1024-character limit", () => {
  const d = frontmatter(skill()).description;
  assert.ok(d && d.length > 50, "has a real description");
  assert.ok(d.length <= 1024, `description is ${d.length} chars`);
});

test("every file SKILL.md points to exists", () => {
  const refs = [...skill().matchAll(/`((?:checks|fixes)\/[\w.-]+\.md|scoring\.md|report-template\.md)`/g)].map((m) => m[1]);
  assert.ok(refs.includes("scoring.md") && refs.includes("report-template.md"));
  assert.ok(refs.some((r) => r.startsWith("checks/")));
  for (const r of new Set(refs)) assert.ok(existsSync(new URL(r, root)), `missing ${r}`);
});

test("SKILL.md stays short", () => {
  const lines = skill().split("\n").length;
  assert.ok(lines <= 160, `SKILL.md is ${lines} lines`);
});
