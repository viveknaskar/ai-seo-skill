#!/usr/bin/env node
// Compares model-run reports with script ground truth, and the runs with each other.
// Usage: node eval/compare.mjs truth.json report1.md [report2.md ...]
import { readFileSync } from "node:fs";
import { parseReport, rowValue } from "./parse-report.mjs";
import { categoryOf } from "./truth.mjs";
import { loadCatalogue } from "./lib/catalogue.mjs";

export function compare(truth, reports) {
  const parsed = reports.map(parseReport);
  const cat = loadCatalogue();
  const rows = truth.covered.map((id) => {
    const tc = truth.checks.find((c) => c.id === id);
    const t = categoryOf(tc);
    const runs = parsed.map((p) => p.checks[id]?.result ?? "missing");
    const agree = runs.filter((r) => r === t).length;
    return { id, truth: t, runs, agree, stable: new Set(runs).size === 1 };
  });
  const comparable = rows.filter((r) => !["na", "unverified"].includes(r.truth));
  const total = comparable.length * parsed.length;
  const agreed = comparable.reduce((s, r) => s + r.agree, 0);
  // Model's own area scores recomputed on the covered checks only, so they compare like with like.
  const subset = parsed.map((p) => {
    const out = {};
    for (const area of ["seo", "geo", "aeo"]) {
      let earned = 0, weight = 0;
      for (const id of truth.covered) {
        const meta = cat.find((c) => c.id === id);
        if (meta.area !== area) continue;
        const v = rowValue(p.checks[id]);
        if (v === null) continue;
        earned += meta.weight * v; weight += meta.weight;
      }
      out[area] = weight ? Math.round((100 * earned) / weight) : null;
    }
    return out;
  });
  const spread = {};
  for (const area of ["seo", "geo", "aeo"]) {
    const xs = parsed.map((p) => p.scores[area]).filter((x) => x != null);
    spread[area] = xs.length ? Math.max(...xs) - Math.min(...xs) : null;
  }
  return {
    rows, agreement: total ? agreed / total : null, comparable: comparable.length, runs: parsed.length,
    disagreements: rows.filter((r) => r.agree < parsed.length && !["na", "unverified"].includes(r.truth)),
    unstable: rows.filter((r) => !r.stable), subset, truthSubset: Object.fromEntries(Object.entries(truth.scores).map(([k, v]) => [k, v.score])),
    reportedScores: parsed.map((p) => p.scores), spread,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [truthFile, ...files] = process.argv.slice(2);
  const c = compare(JSON.parse(readFileSync(truthFile, "utf8")), files.map((f) => readFileSync(f, "utf8")));
  console.log(`Agreement with ground truth: ${(c.agreement * 100).toFixed(0)}% of ${c.comparable} checks x ${c.runs} runs`);
  console.log("Covered-check scores  truth:", JSON.stringify(c.truthSubset), " model:", JSON.stringify(c.subset));
  console.log("Reported scores per run:", JSON.stringify(c.reportedScores), " spread:", JSON.stringify(c.spread));
  for (const r of c.disagreements) console.log(`DISAGREE ${r.id}: truth=${r.truth} runs=${r.runs.join(",")}`);
  for (const r of c.unstable) if (!c.disagreements.includes(r)) console.log(`UNSTABLE ${r.id}: runs=${r.runs.join(",")}`);
}
