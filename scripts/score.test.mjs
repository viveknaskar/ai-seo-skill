import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkValue, areaScore, rankFixes } from "./score.mjs";

test("site checks: pass 1, partial 0.5, fail 0, others excluded", () => {
  assert.equal(checkValue({ result: "pass" }), 1);
  assert.equal(checkValue({ result: "partial" }), 0.5);
  assert.equal(checkValue({ result: "fail" }), 0);
  assert.equal(checkValue({ result: "unverified" }), null);
  assert.equal(checkValue({ result: "na" }), null);
});

test("per-page checks average their verified pages", () => {
  const pages = ["pass", "pass", "partial", "fail", "unverified"];
  assert.equal(checkValue({ pages }), (1 + 1 + 0.5 + 0) / 4);
});

test("per-page check with no verified pages is unverified", () => {
  assert.equal(checkValue({ pages: ["unverified", "na"] }), null);
});

test("area score weights results and excludes unverified and n/a", () => {
  const checks = [
    { weight: 5, result: "pass" },
    { weight: 3, result: "fail" },
    { weight: 2, result: "partial" },
    { weight: 3, result: "unverified" },
    { weight: 1, result: "na" },
  ];
  // (5*1 + 3*0 + 2*0.5) / (5+3+2) = 6/10
  const s = areaScore(checks);
  assert.equal(s.score, 60);
  assert.equal(s.unverifiedWeight, 3);
  // 3 / (5+3+2+3) = 23% → not low confidence
  assert.equal(s.lowConfidence, false);
});

test("low confidence when over 30% of applicable weight is unverified", () => {
  const s = areaScore([
    { weight: 5, result: "pass" },
    { weight: 3, result: "unverified" },
  ]);
  assert.equal(s.score, 100);
  assert.equal(s.lowConfidence, true);
});

test("an area with nothing verified has no score", () => {
  const s = areaScore([{ weight: 3, result: "unverified" }]);
  assert.equal(s.score, null);
  assert.equal(s.lowConfidence, true);
});

test("fixes rank by weight x shortfall / effort, ties by id", () => {
  const ranked = rankFixes([
    { id: "SEO-02", weight: 3, effort: "low", result: "fail" }, // 3
    { id: "GEO-03", weight: 5, effort: "high", result: "fail" }, // 1.67
    { id: "SEO-01", weight: 5, effort: "medium", result: "partial" }, // 1.25
    { id: "AEO-01", weight: 3, effort: "low", result: "fail" }, // 3, sorts before SEO-02
    { id: "SEO-05", weight: 5, effort: "low", result: "pass" }, // excluded
    { id: "GEO-04", weight: 1, effort: "low", result: "unverified" }, // excluded
  ]);
  assert.deepEqual(ranked.map((r) => r.id), ["AEO-01", "SEO-02", "GEO-03", "SEO-01"]);
});

test("the worked example in scoring.md gives the score it states", () => {
  const doc = readFileSync(new URL("../ai-seo/scoring.md", import.meta.url), "utf8");
  const json = doc.match(/```json\n([\s\S]*?)\n```/);
  assert.ok(json, "scoring.md has a json worked example");
  const stated = doc.match(/Score: (\d+)/);
  assert.ok(stated, "scoring.md states the example's score");
  assert.equal(areaScore(JSON.parse(json[1])).score, Number(stated[1]));
});
