// Small regex-based HTML helpers. Good enough for well-formed pages; not a full parser.
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

export function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return out;
}
export const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map((m) => attrs(m[1]));
export const stripNonText = (html) => html.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");

export function title(html) {
  const m = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decode(m[1]).replace(/\s+/g, " ").trim() : null;
}
export const metaContent = (html, key) =>
  tags(html, "meta").filter((a) => (a.name || a.property || "").toLowerCase() === key).map((a) => a.content ?? "");
export const canonicals = (html) =>
  tags(html, "link").filter((a) => (a.rel || "").toLowerCase().split(/\s+/).includes("canonical")).map((a) => a.href ?? "");
export const htmlLang = (html) => (html.match(/<html\b([^>]*)>/i) ? attrs(html.match(/<html\b([^>]*)>/i)[1]).lang ?? null : null);

export function headings(html) {
  const body = stripNonText(html);
  return [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: decode(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(),
  }));
}
export function visibleText(html) {
  return decode(stripNonText(html).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}
export function jsonLd(html) {
  const out = [];
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { out.push(JSON.parse(m[1])); } catch { /* ignore malformed block */ }
  }
  return out;
}
/** Flattens JSON-LD (including @graph and nested objects) into a list of typed nodes. */
export function ldNodes(blocks) {
  const nodes = [];
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === "object") {
      if (o["@type"]) nodes.push(o);
      Object.values(o).forEach(walk);
    }
  };
  walk(blocks);
  return nodes;
}
export const hasType = (node, t) => [].concat(node["@type"]).includes(t);
export function links(html, base) {
  const out = [];
  for (const m of stripNonText(html).matchAll(/<a\b([^>]*)>/gi)) { // ignore anchors inside scripts and templates
    const href = attrs(m[1]).href;
    if (!href || /^(mailto:|tel:|javascript:|#)/i.test(href)) continue;
    try { const u = new URL(href, base); u.hash = ""; out.push(u.href); } catch { /* skip */ }
  }
  return out;
}
