#!/usr/bin/env node
// Runs the real skill headlessly with `claude -p`, N times per site, next to script ground truth.
// This spends money. Every run has a hard cap, and the whole eval stops at --max-total.
//
//   node eval/run.mjs <url> [<url> ...] [--runs 1] [--budget 1.5] [--max-total 6] [--model sonnet] [--out eval/results/<name>]
import { spawnSync } from "node:child_process";
import { mkdtempSync, cpSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { runTruth } from "./truth.mjs";
import { compare } from "./compare.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function arg(name, def) { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : def; }
const sites = process.argv.slice(2).filter((a, i, all) => a.startsWith("http") && !all[i - 1]?.startsWith("--"));
const runs = Number(arg("runs", 1)), budget = Number(arg("budget", 1.5)), maxTotal = Number(arg("max-total", 6)), model = arg("model", "sonnet");
const outRoot = arg("out", join(ROOT, "eval", "results", new Date().toISOString().replace(/[:.]/g, "-")));
if (!sites.length) { console.error("usage: node eval/run.mjs <url> ... [--runs N] [--budget USD] [--max-total USD] [--model m] [--out dir]"); process.exit(2); }

function findReport(dir) {
  for (const f of readdirSync(dir)) if (/^ai-seo-report-.*\.md$/.test(f)) return join(dir, f);
  return null;
}

let spent = 0;
const summary = [];
for (const site of sites) {
  const name = new URL(site).host;
  const dir = join(outRoot, name);
  mkdirSync(dir, { recursive: true });
  console.log(`\n== ${site}: ground truth`);
  const truth = await runTruth(site);
  writeFileSync(join(dir, "truth.json"), JSON.stringify(truth, null, 2));
  const reports = [];
  if (truth.unreachable) { console.log(`  unreachable from this machine (${truth.unreachable}); skipping model runs`); summary.push({ site, agreement: null, runs: 0, unreachable: true }); continue; }
  for (let i = 1; i <= runs; i++) {
    if (spent + budget > maxTotal) { console.log(`stopping: ${spent.toFixed(2)} spent, next run could exceed --max-total ${maxTotal}`); break; }
    const work = mkdtempSync(join(tmpdir(), "ai-seo-eval-"));
    mkdirSync(join(work, ".claude", "skills"), { recursive: true });
    cpSync(join(ROOT, "ai-seo"), join(work, ".claude", "skills", "ai-seo"), { recursive: true });
    const prompt = `Run a quick ai-seo audit of ${site}. Use the Quick audit without asking me anything, and save the report in the current folder.`;
    console.log(`run ${i}/${runs} (cap $${budget}, model ${model}) in ${work}`);
    const t0 = Date.now();
    const r = spawnSync("claude", ["-p", prompt, "--model", model, "--max-budget-usd", String(budget), "--output-format", "json",
      "--permission-mode", "dontAsk", "--allowedTools", "Bash,Read,Write,Edit,Glob,Grep", "--setting-sources", "project", "--no-session-persistence"],
      { cwd: work, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 25 * 60 * 1000 });
    let meta = { run: i, seconds: Math.round((Date.now() - t0) / 1000), exit: r.status };
    try { const j = JSON.parse(r.stdout); Object.assign(meta, { cost: j.total_cost_usd, turns: j.num_turns, error: j.is_error, subtype: j.subtype }); } catch { meta.raw = (r.stdout || r.stderr || "").slice(0, 500); }
    spent += meta.cost ?? budget;
    const rep = findReport(work);
    meta.report = rep ? `run-${i}.md` : null;
    if (rep) { writeFileSync(join(dir, `run-${i}.md`), readFileSync(rep)); reports.push(readFileSync(rep, "utf8")); }
    writeFileSync(join(dir, `run-${i}.json`), JSON.stringify(meta, null, 2));
    console.log(`  -> ${rep ? "report saved" : "NO REPORT"}; cost $${(meta.cost ?? 0).toFixed(2)}; ${meta.seconds}s; total spent $${spent.toFixed(2)}`);
  }
  if (reports.length) {
    const c = compare(truth, reports);
    writeFileSync(join(dir, "comparison.json"), JSON.stringify(c, null, 2));
    console.log(`  agreement with ground truth: ${(c.agreement * 100).toFixed(0)}% of ${c.comparable} checks; disagreements: ${c.disagreements.map((d) => d.id).join(", ") || "none"}`);
    summary.push({ site, agreement: c.agreement, runs: reports.length });
  } else summary.push({ site, agreement: null, runs: 0 });
}
console.log(`\nDone. Spent about $${spent.toFixed(2)}. Results in ${outRoot}`);
writeFileSync(join(outRoot, "summary.json"), JSON.stringify({ spent, model, summary }, null, 2));
