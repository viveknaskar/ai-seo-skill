// Builds the page sample exactly as ai-seo/SKILL.md section 3 describes.
import { get, pool } from "./fetch.mjs";
import { parseRobots } from "./robots.mjs";
import { links } from "./html.mjs";

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&"));

export async function discover(origin) {
  const home = await get(origin + "/");
  const robotsRes = await get(origin + "/robots.txt");
  const robots = robotsRes.status === 200 ? parseRobots(robotsRes.body) : { groups: [], sitemaps: [] };
  const sitemapUrls = robots.sitemaps.length ? robots.sitemaps : [origin + "/sitemap.xml", origin + "/sitemap-index.xml"];
  let urls = [], sitemapFound = null, sitemapOk = false;
  for (const s of sitemapUrls) {
    const res = await get(s);
    if (res.status !== 200 || !/<(urlset|sitemapindex)\b/i.test(res.body)) continue;
    sitemapFound = s; sitemapOk = true;
    if (/<sitemapindex\b/i.test(res.body)) {
      for (const child of locs(res.body)) { const c = await get(child); if (c.status === 200) urls.push(...locs(c.body)); }
    } else urls.push(...locs(res.body));
    break;
  }
  return { home, robotsRes, robots, sitemapFound, sitemapOk, sitemapPageUrls: urls, sitemapListedInRobots: robots.sitemaps.length > 0 };
}

export function buildSample(origin, d, limit, isAllowed = () => true) {
  const host = new URL(origin).host;
  const same = (u) => { try { return new URL(u).host === host; } catch { return false; } };
  const homeUrl = origin + "/";
  const homeLinks = links(d.home.body, d.home.finalUrl).filter(same);
  const norm = (u) => u;
  let candidates = d.sitemapPageUrls.length ? d.sitemapPageUrls : homeLinks;
  candidates = [...new Set(candidates.filter(same).map(norm))];
  const before = candidates.length;
  const skipped = candidates.filter((u) => !isAllowed(u)); // SKILL.md: skip URLs robots.txt disallows, but keep them for SEO-03
  candidates = candidates.filter((u) => isAllowed(u));
  const skippedByRobots = before - candidates.length;
  const pick = (re) => homeLinks.find((u) => re.test(new URL(u).pathname));
  const about = pick(/^\/(about|about-me|about-us)(\.html?)?\/?$/i);
  const contact = pick(/^\/(contact|contact-us)\/?$/i);
  const always = [homeUrl, about, contact].filter(Boolean);
  const alwaysSet = new Set(always.map((u) => u.replace(/\/$/, "")));
  const groups = new Map();
  for (const u of candidates) {
    if (alwaysSet.has(u.replace(/\/$/, ""))) continue;
    const seg = new URL(u).pathname.split("/").filter(Boolean);
    if (seg.length === 0) continue;
    const key = seg.length === 1 ? "top level" : /^\d{4}$/.test(seg[0]) ? "posts" : seg[0];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(u);
  }
  const picked = [];
  for (let i = 0; picked.length < limit; i++) {
    let any = false;
    for (const list of groups.values()) {
      if (i < list.length) { any = true; if (picked.length < limit) picked.push(list[i]); }
    }
    if (!any) break;
  }
  return { sample: [...always, ...picked], skippedByRobots, skipped, candidateCount: before, about, contact, groups: Object.fromEntries([...groups].map(([k, v]) => [k, v.length])) };
}
