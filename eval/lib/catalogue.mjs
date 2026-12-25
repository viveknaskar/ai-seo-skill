// Reads ai-seo/checks/*.md into [{ id, name, area, weight, effort, scope }].
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const CHECKS = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "ai-seo", "checks");
export const AREAS = { seo: "Search", geo: "AI citations", aeo: "Direct answers" };

export function loadCatalogue(dir = CHECKS) {
  const out = [];
  for (const file of ["seo", "geo", "aeo"]) {
    const text = readFileSync(join(dir, `${file}.md`), "utf8");
    for (const block of text.split(/^(?=### )/m).filter((b) => b.startsWith("### "))) {
      const [h, ...lines] = block.split("\n");
      const m = h.match(/^### ([A-Z]{3}-\d{2}) · (.+)$/);
      const f = Object.fromEntries(lines.map((l) => l.match(/^([A-Za-z ]+): (.+)$/)).filter(Boolean).map((x) => [x[1], x[2].trim()]));
      out.push({ id: m[1], name: m[2].trim(), area: file, weight: Number(f.Weight), effort: f.Effort, scope: f.Scope });
    }
  }
  return out;
}
