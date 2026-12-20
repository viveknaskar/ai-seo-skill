import { test } from "node:test";
import assert from "node:assert/strict";
import { validateCatalogue, validateAll } from "./check-catalogue.mjs";

const good = `# Search checks

### SEO-01 · Canonical link
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: Find the link with rel="canonical" in the head.
Pass: One canonical link pointing to the page's own preferred URL.
Partial: Canonical present but points to another page without reason.
Fail: No canonical link, or more than one.
Why it matters: Tells search engines which URL to rank when copies exist.
Fix: Add one canonical link to the page head.
Source: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
`;

test("a well-formed check has no errors", () => {
  assert.deepEqual(validateCatalogue(good, "seo.md"), []);
});

test("reports each missing required field by check id", () => {
  const text = good.replace(/^Fix: .*\n/m, "").replace(/^Source: .*\n/m, "");
  const errors = validateCatalogue(text, "seo.md");
  assert.ok(errors.includes("seo.md SEO-01: missing field Fix"));
  assert.ok(errors.includes("seo.md SEO-01: missing field Source"));
});

test("partial is optional", () => {
  const text = good.replace(/^Partial: .*\n/m, "");
  assert.deepEqual(validateCatalogue(text, "seo.md"), []);
});

test("rejects a weight outside 1, 2, 3, 5", () => {
  const errors = validateCatalogue(good.replace("Weight: 3", "Weight: 4"), "seo.md");
  assert.deepEqual(errors, ["seo.md SEO-01: Weight must be 1, 2, 3 or 5 (got 4)"]);
});

test("rejects unknown scope, effort and raw-HTML values", () => {
  const text = good
    .replace("Scope: per page", "Scope: everywhere")
    .replace("Effort: low", "Effort: tiny")
    .replace("Needs raw HTML: yes", "Needs raw HTML: maybe");
  const errors = validateCatalogue(text, "seo.md");
  assert.equal(errors.length, 3);
  assert.ok(errors.some((e) => e.includes("Scope")));
  assert.ok(errors.some((e) => e.includes("Effort")));
  assert.ok(errors.some((e) => e.includes("Needs raw HTML")));
});

test("id prefix must match the file's area", () => {
  const errors = validateCatalogue(good, "geo.md");
  assert.deepEqual(errors, ["geo.md SEO-01: id prefix must be GEO"]);
});

test("rejects a malformed check heading", () => {
  const errors = validateCatalogue(good.replace("### SEO-01 · Canonical link", "### SEO-1 Canonical"), "seo.md");
  assert.deepEqual(errors, ['seo.md: bad check heading "### SEO-1 Canonical" (want "### SEO-NN · Title")']);
});

test("a file with no checks is an error", () => {
  assert.deepEqual(validateCatalogue("# Search checks\n", "seo.md"), ["seo.md: no checks found"]);
});

test("duplicate ids are reported across files", () => {
  const errors = validateAll([
    ["seo.md", good],
    ["seo.md", good],
  ]);
  assert.ok(errors.includes("duplicate id SEO-01"));
});
