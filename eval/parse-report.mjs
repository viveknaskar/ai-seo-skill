// Parses an ai-seo report (Markdown) into scores and per-check results.
const NORMAL = [
  [/^pass\b/, "pass"], [/^partial\b/, "partial"], [/^fail\b/, "fail"],
  [/^(couldn.?t verify|could not verify|unverified)/, "unverified"], [/^(n\/a|not applicable|na)\b/, "na"],
];

export function parseReport(md) {
  const scores = {};
  const scoreRows = [["seo", /^\|\s*Search\b/i], ["geo", /^\|\s*AI citations/i], ["aeo", /^\|\s*Direct answers/i]];
  for (const line of md.split("\n")) {
    for (const [area, re] of scoreRows) {
      if (re.test(line) && !(area in scores)) {
        const cell = line.split("|")[2] ?? "";
        const m = cell.match(/\d+/);
        scores[area] = m ? Number(m[0]) : null;
      }
    }
  }
  const checks = {};
  for (const line of md.split("\n")) {
    const m = line.match(/^\|\s*([A-Z]{3}-\d{2})\b[^|]*\|\s*([^|]+?)\s*\|(.*)\|\s*$/);
    if (!m) continue;
    const cell = m[2].replace(/\*/g, "").trim().toLowerCase();
    const hit = NORMAL.find(([re]) => re.test(cell));
    const counts = {};
    for (const c of cell.matchAll(/(\d+)\s+(pass|partial|fail)\b/g)) counts[c[2]] = Number(c[1]);
    checks[m[1]] = { result: hit ? hit[1] : "unknown", counts: Object.keys(counts).length ? counts : null, evidence: m[3].trim() };
  }
  const header = md.match(/Audited (\d{4}-\d{2}-\d{2}) · (\d+) pages checked · (Quick|Full) audit · Fetched as ([^\n]+)/);
  return { scores, checks, pages: header ? Number(header[2]) : null, depth: header ? header[3] : null, fetchedAs: header ? header[4].trim() : null };
}

const V = { pass: 1, partial: 0.5, fail: 0 };
/** 0-1 value of a parsed row, or null when it is unverified, not applicable or unreadable. */
export function rowValue(row) {
  if (!row) return null;
  if (row.counts) {
    const n = Object.values(row.counts).reduce((a, b) => a + b, 0);
    return n ? Object.entries(row.counts).reduce((s, [k, c]) => s + V[k] * c, 0) / n : null;
  }
  return row.result in V ? V[row.result] : null;
}
