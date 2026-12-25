// Independent implementations of the mechanical checks, used as ground truth.
// Each returns { id, result } for site checks or { id, pages: [...] } for per-page checks,
// plus short evidence. Results use: pass | partial | fail | na | unverified.
import { get, pool } from "./lib/fetch.mjs";
import { allowed } from "./lib/robots.mjs";
import * as H from "./lib/html.mjs";

const pathOf = (u) => { const x = new URL(u); return x.pathname + x.search; };
const strip = (u) => u.replace(/#.*$/, "").replace(/\/$/, "").toLowerCase();
const page = (ctx, fn) => ctx.pages.map((p, i) => fn(p, i));
const countBy = (arr) => arr.reduce((m, r) => ((m[r] = (m[r] || 0) + 1), m), {});
const per = (id, pages, evidence) => ({ id, pages, evidence });
const site = (id, result, evidence) => ({ id, result, evidence });

export const COVERED = ["SEO-01", "SEO-02", "SEO-03", "SEO-04", "SEO-05", "SEO-06", "SEO-07", "SEO-08", "SEO-09", "SEO-11", "SEO-12", "SEO-13", "SEO-14", "GEO-01", "GEO-02", "GEO-03", "GEO-04", "GEO-05", "GEO-11", "AEO-06"];

export async function runChecks(ctx) {
  const out = [];
  const { origin, pages, d, skipped = [], candidateCount = skipped.length } = ctx;
  const isHome = (p) => strip(p.url) === strip(origin + "/");

  out.push(per("SEO-01", page(ctx, (p) => (p.res.status !== 200 ? "fail" : p.res.hops > 1 ? "partial" : "pass")), "final status and redirect hops"));

  const http = await get(origin.replace(/^https:/, "http:") + "/");
  out.push(site("SEO-02", http.finalUrl.startsWith("https://") ? "pass" : "fail", `http:// ended at ${http.finalUrl} (${http.status}, ${http.hops} hops)`));

  const rb = d.robotsRes;
  if (rb.status === 404 || rb.status === 410) out.push(site("SEO-03", "pass", "no robots.txt (clean 404)"));
  else if (rb.status >= 500 || rb.status === 0) out.push(site("SEO-03", "fail", `robots.txt returned ${rb.status || rb.error}`));
  else {
    const blocked = [];
    for (const bot of ["Googlebot", "Bingbot", "*"]) for (const p of pages) if (!allowed(d.robots, bot, pathOf(p.url))) blocked.push(`${bot}:${pathOf(p.url)}`);
    const expected = /^\/(login|signin|admin|wp-admin|cart|checkout|search|account|api)/i;
    const counted = skipped.filter((u) => !expected.test(pathOf(u)));
    const homeBlocked = ["Googlebot", "Bingbot", "*"].some((bot) => !allowed(d.robots, bot, "/"));
    const result = homeBlocked || blocked.length || (counted.length && counted.length >= candidateCount / 2) ? "fail" : counted.length ? "partial" : "pass";
    out.push(site("SEO-03", result, blocked.length ? `blocked ${blocked.slice(0, 3).join(", ")}` : `${counted.length} of ${candidateCount} candidates disallowed and not on the expected list (CSS/JS folders not checked)`));
  }

  const inMap = new Set(d.sitemapPageUrls.map(strip));
  const missing = pages.filter((p) => !inMap.has(strip(p.url)));
  out.push(site("SEO-04", !d.sitemapOk ? "fail" : d.sitemapListedInRobots && missing.length === 0 ? "pass" : "partial",
    `sitemap ${d.sitemapOk ? "found" : "not found"}; listed in robots: ${d.sitemapListedInRobots}; ${missing.length} sampled pages missing`));

  const robotsMeta = (p) => [...H.metaContent(p.html, "robots"), ...H.metaContent(p.html, "googlebot"), p.res.headers.get("x-robots-tag") ?? ""].join(",").toLowerCase();
  out.push(per("SEO-05", page(ctx, (p) => (/noindex|none/.test(robotsMeta(p)) ? "fail" : "pass")), "noindex in meta or X-Robots-Tag"));

  out.push(per("SEO-06", page(ctx, (p) => {
    const c = H.canonicals(p.html);
    if (c.length !== 1) return "fail";
    if (!/^https?:\/\//i.test(c[0])) return "partial";
    return strip(c[0]) === strip(p.res.finalUrl) ? "pass" : "partial";
  }), "one absolute self-canonical"));

  const titles = pages.map((p) => H.title(p.html));
  const titleCount = countBy(titles.filter(Boolean).map((t) => t.toLowerCase()));
  out.push(per("SEO-07", titles.map((t) => !t ? "fail" : titleCount[t.toLowerCase()] > 1 || /^(home|untitled|index)$/i.test(t) || t.length < 20 || t.length > 75 ? "partial" : "pass"), "title present, unique, 20-75 characters"));

  const descs = pages.map((p) => (H.metaContent(p.html, "description")[0] ?? "").trim());
  const descCount = countBy(descs.filter(Boolean).map((t) => t.toLowerCase()));
  out.push(per("SEO-08", descs.map((t) => !t ? "fail" : descCount[t.toLowerCase()] > 1 || t.length < 60 || t.length > 170 ? "partial" : "pass"), "description present, unique, 60-170 characters"));

  out.push(per("SEO-09", page(ctx, (p) => {
    const hs = H.headings(p.html);
    const h1 = hs.filter((h) => h.level === 1).length;
    if (h1 !== 1) return "fail";
    const skips = hs.some((h, i) => i > 0 && h.level > hs[i - 1].level + 1);
    return skips ? "partial" : "pass";
  }), "exactly one h1; no skipped levels (whole page, including related-article cards)"));

  out.push(per("SEO-11", page(ctx, (p) => (H.metaContent(p.html, "viewport").some((c) => /width\s*=\s*device-width/i.test(c)) ? "pass" : "fail")), "viewport width=device-width"));
  out.push(per("SEO-12", page(ctx, (p) => (/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(H.htmlLang(p.html) ?? "") ? "pass" : "fail")), "html lang attribute"));
  out.push(per("SEO-13", page(ctx, (p) => {
    const n = ["og:title", "og:description", "og:image"].filter((k) => H.metaContent(p.html, k).length).length + (H.metaContent(p.html, "twitter:card").length ? 1 : 0);
    return n === 4 ? "pass" : n === 0 ? "fail" : "partial";
  }), "og:title, og:description, og:image, twitter:card"));

  const host = new URL(origin).host;
  const seen = new Set(), internal = [];
  for (const p of pages) for (const l of H.links(p.html, p.res.finalUrl)) {
    if (new URL(l).host !== host || /\.(css|js|png|jpe?g|gif|svg|webp|ico|xml|txt|woff2?|pdf)(\?|$)/i.test(l)) continue;
    if (!seen.has(strip(l))) { seen.add(strip(l)); internal.push(l); }
  }
  const toCheck = internal.slice(0, 30);
  const lr = await pool(toCheck, async (u) => { let r = await get(u, { method: "HEAD" }); if (r.status === 0 || r.status >= 400) r = await get(u); return r.status; });
  const broken = lr.filter((s) => s === 0 || s >= 400).length;
  out.push(site("SEO-14", toCheck.length === 0 ? "na" : broken === 0 ? "pass" : broken <= 2 ? "partial" : "fail", `${broken} broken of ${toCheck.length} internal links tested`));

  const bots = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"];
  const blockedCount = (b) => pages.filter((p) => !allowed(d.robots, b, pathOf(p.url))).length;
  const someBlocked = bots.filter((b) => blockedCount(b) > 0), fullyBlocked = bots.filter((b) => blockedCount(b) === pages.length);
  out.push(site("GEO-01", someBlocked.length === 0 ? "pass" : fullyBlocked.length === 3 ? "fail" : "partial",
    someBlocked.length ? `blocked somewhere: ${someBlocked.join(", ")}; blocked everywhere: ${fullyBlocked.join(", ") || "none"}` : "all three allowed"));

  out.push(per("GEO-02", page(ctx, (p) => {
    const rm = robotsMeta(p);
    if (/nosnippet|max-snippet:\s*0\b/.test(rm)) return "fail";
    return /data-nosnippet/i.test(p.html) ? "partial" : "pass";
  }), "nosnippet / max-snippet:0 / data-nosnippet"));

  out.push(per("GEO-03", page(ctx, (p) => {
    const words = H.visibleText(p.html).split(" ").filter(Boolean).length;
    const hasHeading = H.headings(p.html).some((h) => h.level <= 3 && h.text);
    return words < 10 ? "fail" : hasHeading && words >= 20 ? "pass" : "partial";
  }), "heuristic: a heading (h1-h3) and at least 20 words of text in the raw HTML (an empty app shell has almost none)"));

  const ll = await get(origin + "/llms.txt");
  if (ll.status !== 200) out.push(site("GEO-04", "fail", `/llms.txt returned ${ll.status}`));
  else {
    const urls = [...ll.body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]).slice(0, 30);
    const wellFormed = /^#\s+\S/.test(ll.body.trimStart()) && urls.length > 0;
    const codes = await pool(urls, async (u) => { let r = await get(u, { method: "HEAD" }); if (r.status === 0 || r.status >= 400) r = await get(u); return r.status; });
    const bad = codes.filter((c) => c === 0 || c >= 400).length;
    out.push(site("GEO-04", wellFormed && bad <= urls.length / 2 ? "pass" : "partial", `well formed: ${wellFormed}; ${bad} of ${urls.length} links broken`));
  }

  const nodes = H.ldNodes(pages[0] ? H.jsonLd(pages[0].html) : []);
  const ident = nodes.filter((n) => ["WebSite", "Organization", "Person"].some((t) => H.hasType(n, t)));
  const sameAs = Math.max(0, ...ident.filter((n) => !H.hasType(n, "WebSite")).map((n) => [].concat(n.sameAs ?? []).length));
  const named = ident.some((n) => n.name && n.url);
  const logo = ident.some((n) => n.logo || n.image);
  out.push(site("GEO-05", !ident.length ? "fail" : named && sameAs >= 2 && logo ? "pass" : "partial", `identity nodes: ${ident.length}; sameAs: ${sameAs}; logo/image: ${logo}`));

  const homeLinks = H.links(pages[0]?.html ?? "", origin + "/");
  const find = (re) => homeLinks.find((u) => new URL(u).host === host && re.test(new URL(u).pathname));
  const about = find(/^\/(about|about-me|about-us)(\.html?)?\/?$/i);
  let contact = find(/^\/(contact|contact-us|get-in-touch)\/?$/i);
  if (!contact) {
    const sup = find(/^\/(support|help)(\.html?)?\/?$/i);
    if (sup) { const r = await get(sup); if (/href\s*=\s*["']tel:|<form\b/i.test(r.body) || /[\w.+-]+@[\w-]+\.[\w.-]+|\+?\d[\d\s().-]{7,}\d/.test(H.visibleText(r.body))) contact = sup; }
  }
  const everywhere = (u) => u && pages.every((p) => H.links(p.html, p.res.finalUrl).some((l) => strip(l) === strip(u)));
  const exist = [about, contact].filter(Boolean).length;
  out.push(site("GEO-11", exist === 2 && everywhere(about) && everywhere(contact) ? "pass" : exist === 0 ? "fail" : "partial", `about: ${about ?? "none"}; contact: ${contact ?? "none"}`));

  out.push(per("AEO-06", page(ctx, (p) => {
    if (isHome(p)) return "na";
    const ld = H.ldNodes(H.jsonLd(p.html)).some((n) => H.hasType(n, "BreadcrumbList"));
    const vis = /(aria-label|class)\s*=\s*["'][^"']*breadcrumb/i.test(p.html);
    return ld && vis ? "pass" : ld || vis ? "partial" : "fail";
  }), "BreadcrumbList JSON-LD and a visible breadcrumb trail"));

  return out;
}
