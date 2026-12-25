import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { parseRobots, allowed } from "./lib/robots.mjs";
import { parseReport, rowValue } from "./parse-report.mjs";
import { runTruth, categoryOf } from "./truth.mjs";
import { compare } from "./compare.mjs";

test("robots: longest match wins, wildcards and $ work, named group beats *", () => {
  const r = parseRobots("User-agent: *\nDisallow: /a/\nAllow: /a/ok/\nDisallow: /*.pdf$\n\nUser-agent: PerplexityBot\nDisallow: /\n");
  assert.equal(allowed(r, "Googlebot", "/a/x"), false);
  assert.equal(allowed(r, "Googlebot", "/a/ok/x"), true);
  assert.equal(allowed(r, "Googlebot", "/doc.pdf"), false);
  assert.equal(allowed(r, "Googlebot", "/doc.pdf.html"), true);
  assert.equal(allowed(r, "PerplexityBot", "/anything"), false);
  assert.equal(allowed(parseRobots(""), "Googlebot", "/x"), true);
});

test("parseReport reads scores and every check row from a real report", () => {
  const md = readFileSync(new URL("../examples/ai-seo-report-example.com-2026-12-21.md", import.meta.url), "utf8");
  const p = parseReport(md);
  assert.deepEqual(p.scores, { seo: 90, geo: 69, aeo: 44 });
  assert.equal(Object.keys(p.checks).length, 36);
  assert.equal(p.checks["SEO-02"].result, "pass");
  assert.equal(p.checks["SEO-06"].result, "partial");
  assert.equal(p.checks["SEO-08"].counts.pass, 6);
  assert.equal(rowValue(p.checks["SEO-08"]), (6 + 0.5 * 0) / 11);
  assert.equal(p.pages, 11);
  assert.equal(p.depth, "Quick");
});

// A small site with known defects, so the ground-truth checks can be tested offline.
const page = ({ title = "A good page title here", desc = "A description that is long enough to count as a real summary of this page.", lang = ' lang="en"', head = "", body = "" } = {}) =>
  `<!doctype html><html${lang}><head>${title === null ? "" : `<title>${title}</title>`}${desc === null ? "" : `<meta name="description" content="${desc}">`}` +
  `<meta name="viewport" content="width=device-width, initial-scale=1"><meta property="og:title" content="t"><meta property="og:description" content="d"><meta property="og:image" content="i"><meta name="twitter:card" content="summary">${head}</head>` +
  `<body><nav><a href="/about/">About</a><a href="/contact/">Contact</a></nav>${body}</body></html>`;

async function withSite(fn) {
  let origin = "";
  const canon = (p) => `<link rel="canonical" href="${origin}${p}">`;
  const text = "word ".repeat(80);
  const routes = {
    "/robots.txt": () => `User-agent: *\nDisallow: /private/\n\nUser-agent: PerplexityBot\nDisallow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
    "/sitemap.xml": () => `<?xml version="1.0"?><urlset>${["/", "/about/", "/contact/", "/blog/a/", "/blog/b/", "/private/x/", "/docs/guide/"].map((p) => `<url><loc>${origin}${p}</loc></url>`).join("")}</urlset>`,
    "/": () => page({ head: canon("/") + `<script type="application/ld+json">{"@graph":[{"@type":"WebSite","name":"Site","url":"${origin}/"},{"@type":"Person","name":"Pat","url":"${origin}/about/","image":"x","sameAs":["https://a.example/p","https://b.example/p"]}]}</script>`, body: `<h1>Home</h1><p>${text}</p><a href="/missing/">gone</a><script>var t = '<a href="' + a.url + '">';</script>` }),
    "/about/": () => page({ title: "About this fine little site", head: canon("/about/"), body: `<h1>About</h1><p>${text}</p>` }),
    "/contact/": () => page({ title: "Contact the people behind it", lang: "", head: canon("/contact/"), body: `<h1>Contact</h1><p>${text}</p>` }),
    "/blog/a/": () => page({ title: "Same title on two pages", head: canon("/blog/a/"), body: `<h1>A</h1><p>${text}</p>` }),
    "/blog/b/": () => page({ title: "Same title on two pages", desc: null, head: canon("/blog/b/"), body: `<h1>B</h1><p>${text}</p>` }),
    "/private/x/": () => page({ title: "A private page in the sample", head: canon("/private/x/"), body: `<h1>P</h1><p>${text}</p>` }),
    "/docs/guide/": () => page({ title: "A guide that skips headings", head: canon("/docs/guide/") + '<meta name="robots" content="noindex">', body: `<h1>G</h1><h3>Skipped h2</h3><p>${text}</p>` }),
  };
  const server = createServer((req, res) => {
    const f = routes[req.url];
    if (!f) { res.statusCode = 404; return res.end("not found"); }
    res.setHeader("content-type", req.url.endsWith(".xml") ? "application/xml" : req.url.endsWith(".txt") ? "text/plain" : "text/html");
    res.end(f());
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  origin = `http://127.0.0.1:${server.address().port}`;
  try { return await fn(origin); } finally { server.close(); }
}

test("ground truth finds the planted defects and passes the good checks", async () => {
  await withSite(async (origin) => {
    const t = await runTruth(origin);
    const by = Object.fromEntries(t.checks.map((c) => [c.id, c]));
    const pages = (id) => Object.fromEntries(t.sample.map((u, i) => [new URL(u).pathname, by[id].pages[i]]));
    assert.deepEqual(t.sample.map((u) => new URL(u).pathname), ["/", "/about/", "/contact/", "/blog/a/", "/docs/guide/", "/blog/b/"]);
    assert.equal(t.skippedByRobots, 1, "/private/x/ is disallowed, so SKILL.md says to skip it");
    assert.equal(categoryOf(by["SEO-01"]), "pass");
    assert.equal(by["SEO-02"].result, "fail", "http origin with no redirect");
    assert.equal(by["SEO-03"].result, "partial", "one disallowed candidate (/private/x/) is not on the expected list, and it is under half of all candidates");
    assert.equal(by["SEO-04"].result, "pass");
    assert.equal(pages("SEO-05")["/docs/guide/"], "fail");
    assert.equal(pages("SEO-05")["/"], "pass");
    assert.equal(pages("SEO-07")["/blog/a/"], "partial", "duplicate title");
    assert.equal(pages("SEO-07")["/about/"], "pass");
    assert.equal(pages("SEO-08")["/blog/b/"], "fail", "no description");
    assert.equal(pages("SEO-09")["/docs/guide/"], "partial", "h1 then h3");
    assert.equal(pages("SEO-12")["/contact/"], "fail", "no lang");
    assert.equal(by["SEO-14"].result, "partial", "one broken link: /missing/");
    assert.equal(by["GEO-01"].result, "partial", "PerplexityBot blocked");
    assert.equal(by["GEO-04"].result, "fail", "no llms.txt");
    assert.equal(by["GEO-05"].result, "pass");
    assert.equal(by["GEO-11"].result, "pass");
    assert.equal(pages("AEO-06")["/"], "na");
    assert.equal(pages("AEO-06")["/about/"], "fail");
  });
});

test("compare scores agreement and reports disagreements and instability", () => {
  const truth = {
    covered: ["SEO-02", "SEO-06"], scores: { seo: { score: 50 }, geo: { score: null }, aeo: { score: null } },
    checks: [{ id: "SEO-02", result: "pass" }, { id: "SEO-06", result: "partial" }],
  };
  const report = (a, b) => `## Scores\n| Area | Score | x |\n|---|---|---|\n| Search (Google, Bing) | 80 | x |\n\n| Check | Result | Evidence |\n|---|---|---|\n| SEO-02 · HTTPS | ${a} | e |\n| SEO-06 · Canonical | ${b} | e |\n`;
  const c = compare(truth, [report("pass", "partial"), report("fail", "partial")]);
  assert.equal(c.agreement, 3 / 4);
  assert.deepEqual(c.disagreements.map((d) => d.id), ["SEO-02"]);
  assert.deepEqual(c.unstable.map((d) => d.id), ["SEO-02"]);
  assert.equal(c.subset[0].seo, Math.round((100 * (3 * 1 + 3 * 0.5)) / 6));
});

test("ground truth: a tiny one-page site has no links to test, and its short text still counts as present", async () => {
  const server = createServer((req, res) => {
    if (req.url !== "/") { res.statusCode = 404; return res.end(); }
    res.setHeader("content-type", "text/html");
    res.end(page({ body: "<h1>Hello</h1><p>" + "word ".repeat(25) + "</p>", head: "" }).replace(/<nav>.*?<\/nav>/, ""));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const t = await runTruth(`http://127.0.0.1:${server.address().port}`);
    const by = Object.fromEntries(t.checks.map((c) => [c.id, c]));
    assert.equal(by["SEO-14"].result, "na");
    assert.equal(categoryOf(by["GEO-03"]), "pass");
    assert.equal(categoryOf(by["AEO-06"]), "na");
  } finally { server.close(); }
});
