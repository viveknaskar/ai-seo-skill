#!/usr/bin/env node
// Ground truth for the mechanical checks. Usage:
//   node eval/truth.mjs https://example.com [--full] [--out truth.json]
import { writeFileSync } from "node:fs";
import { discover, buildSample } from "./lib/sample.mjs";
import { get, pool } from "./lib/fetch.mjs";
import { runChecks, COVERED } from "./checks.mjs";
import { allowed } from "./lib/robots.mjs";
import { loadCatalogue } from "./lib/catalogue.mjs";
import { areaScore, checkValue } from "../scripts/score.mjs";

export async function runTruth(site, { limit = 10 } = {}) {
  const origin = new URL(site).origin;
  const d = await discover(origin);
  if (d.home.status === 0) return { site: origin, date: new Date().toISOString().slice(0, 10), unreachable: d.home.error ?? "no response", covered: COVERED, checks: [], scores: {} };
  const pathOfUrl = (u) => { const x = new URL(u); return x.pathname + x.search; };
  const s = buildSample(origin, d, limit, (u) => allowed(d.robots, "*", pathOfUrl(u)));
  const pages = await pool(s.sample, async (url) => { const res = await get(url); return { url, res, html: res.body }; });
  const checks = await runChecks({ origin, d, pages, skipped: s.skipped, candidateCount: s.candidateCount });
  const cat = loadCatalogue();
  const withMeta = checks.map((c) => ({ ...c, ...cat.find((x) => x.id === c.id) }));
  const scores = scoreChecks(withMeta);
  return { site: origin, date: new Date().toISOString().slice(0, 10), limit, sample: s.sample, skippedByRobots: s.skippedByRobots, skipped: s.skipped, candidateCount: s.candidateCount, groups: s.groups, covered: COVERED, checks: withMeta, scores };
}

export function scoreChecks(checks) {
  const res = {};
  for (const area of ["seo", "geo", "aeo"]) res[area] = areaScore(checks.filter((c) => c.area === area).map((c) => ({ ...c, result: c.result ?? undefined })));
  return res;
}
export const categoryOf = (c) => {
  const v = checkValue(c);
  return v === null ? (c.pages ? (c.pages.every((r) => r === "na") ? "na" : "unverified") : c.result) : v === 1 ? "pass" : v === 0 ? "fail" : "partial";
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const url = args.find((a) => !a.startsWith("--"));
  if (!url) { console.error("usage: node eval/truth.mjs <url> [--full] [--out file]"); process.exit(2); }
  const out = args.includes("--out") ? args[args.indexOf("--out") + 1] : null;
  const t = await runTruth(url, { limit: args.includes("--full") ? 50 : 10 });
  if (out) writeFileSync(out, JSON.stringify(t, null, 2));
  console.log(`${t.site}: ${t.sample.length} pages; scores on ${t.covered.length} covered checks`, JSON.stringify(t.scores));
  for (const c of t.checks) console.log(c.id.padEnd(7), categoryOf(c).padEnd(8), c.pages ? JSON.stringify(Object.entries(c.pages.reduce((m, r) => ((m[r] = (m[r] || 0) + 1), m), {})).map(([k, v]) => `${v} ${k}`)) : "", "|", c.evidence);
}
