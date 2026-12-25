---
name: ai-seo
description: Audits a website for search engines and AI answers. Checks whether Google and Bing can crawl and rank it (SEO), whether ChatGPT search, Perplexity, Claude and Google AI Overviews can find and quote it (GEO), and whether it can win featured snippets and voice answers (AEO), then saves a scored Markdown report with a ranked fix list. Use when the user gives a URL or domain and asks to audit its SEO, check AI search or LLM visibility, run a GEO or AEO check, find out why a site isn't ranking or being cited, or re-run an earlier ai-seo audit. When run inside the site's own source code, it can also offer to apply the fixes.
---

# ai-seo

Audit one website for three things and report them in plain language:

- **Search**: can Google and Bing crawl, index and rank it?
- **AI citations (GEO)**: will AI search find it, understand it and quote it?
- **Direct answers (AEO)**: can it win featured snippets and voice answers?

Every score comes from the fixed checks in `checks/seo.md`, `checks/geo.md` and
`checks/aeo.md`, scored with `scoring.md`. Don't add points by judgement, and never
report a pass or fail you didn't see evidence for.

## 1. Scope

- Get the site's URL. Normalise it to `https://` and note the domain.
- If the user hasn't said, ask once: **Quick audit** (homepage plus up to 10 pages,
  a few minutes) or **Full audit** (up to 50 pages, longer)? Skip the question if
  they already chose, or said "quick" or "full".
- If the user asks for more pages, allow up to 200.

## 2. Fetch pages the right way

Checks marked `Needs raw HTML: yes` need the page's real HTML, not a summary.

- **If you can run shell commands**, fetch with curl, one page at a time:
  ```bash
  curl -sS -L --max-time 20 --max-redirs 5 \
    -A "Mozilla/5.0 (compatible; ai-seo/1.0; +https://github.com/viveknaskar/ai-seo-skill)" \
    -D - -o page.html -w '%{http_code} %{num_redirects} %{url_effective}\n' "<url>"
  ```
  Keep the status, redirect count, final URL, response headers and HTML. Work in a
  temporary folder, not the user's project, and delete it when done.
- **Otherwise** use your web fetch tool. If what comes back isn't the raw HTML, mark
  every raw-HTML check for that page as "couldn't verify". Say in the report that
  pages were fetched as summaries.
- Be polite: no more than 2 requests at a time, and skip URLs that robots.txt
  disallows for `*`. If the site blocks you (403, 429, challenge pages), stop
  crawling more pages, and score what you have, with the rest as couldn't verify.

## 3. Discover the site

1. Fetch the homepage, `/robots.txt`, the sitemap (from robots.txt's `Sitemap:` line,
   else `/sitemap.xml`, else `/sitemap-index.xml`; follow sitemap indexes one
   level), and `/llms.txt`.
2. Build the page sample the same way every time, so repeat audits check the same pages:
   - **Candidates:** the sitemap's URLs in the order the sitemap lists them (same
     host only, no duplicates). With no sitemap, the homepage's links in page order.
   - **Skipped candidates:** drop candidates that robots.txt disallows for `*`, but
     keep that list and the total number of candidates: SEO-03 uses both.
   - **Always include** the homepage, then the about page and the contact page if
     the homepage links to them. These don't count toward the limit.
   - **Group** the other candidates by their first path segment (`/blog/…`,
     `/paths/…`); a first segment that is a 4-digit year counts as one group, "posts".
     Pages with a single segment (`/pricing/`) form one group, "top level".
   - **Take round-robin:** the first URL of each group in the order the groups first
     appear, then the second of each, and so on, until you reach the limit from
     step 1 (10 for Quick, 50 for Full) or run out.
   - List the final sample in the report under "Every check".
3. **Sort each sampled page into one kind**, and use it to decide which checks apply:
   - **homepage**, **about**, **contact**;
   - **listing**: its main content is mostly links or cards that lead to other pages,
     on or off the site (blog index, category, tag, archive, a hub of courses, a list
     of recommended products), including page 2, 3 and so on of such a list;
   - **content page**: everything else (posts, guides, docs, course and product
     pages). Checks that say "on each content page" are not applicable elsewhere.
4. **Repeat audits:** if an earlier `ai-seo-report-<domain>-*.md` of the same
   depth is in the folder, reuse its page list (shown under "Every check") so the
   comparison is fair. Drop pages that now fail to load, and say so.

## 4. Run the checks

**Main content** means the page's own text. Leave out navigation, header, footer,
sidebars, cookie banners, comments, author boxes, and "related", "recommended" or
"latest" article blocks: their headings, paragraphs and images don't count for any
check. Where a check says "roughly", use the range it gives; never invent your own.

Open the three files in `checks/`. Run every check in order. For a `per page` check,
run it on every sampled page; for a `site` check, once. Record for each:

- the result: pass, partial, fail, couldn't verify, or not applicable, following the
  check's own Pass / Partial / Fail / Not applicable rules exactly;
- the evidence: the page and what you saw (a short quote of the tag or text).

Judgement checks (specific facts, direct answers, standalone sections) still use
the check's rule: read the main content of each page and decide against that rule.

## 5. Score and write the report

1. Score each area with `scoring.md`, and rank the fixes with its formula.
2. Fill in `report-template.md`. Write every check name exactly as
   `SEO-01 · Pages load without errors` (ID, a middle dot, the name from the check
   file) in the summary and in the "Every check" table. Make every "Why", "Where" and "How" specific to this
   site: name the pages, quote what's wrong, say what to write instead.
3. Save it as `ai-seo-report-<domain>-<YYYY-MM-DD>.md` in the current folder (add
   `-2`, `-3` if the name is taken). Where there's no folder to save into, create the
   Markdown file for the user to download.
4. In chat, give only the three scores, the top 3 fixes, and the report's file name.

## 6. Offer to fix (only inside the site's own code)

Check whether the current folder is this site's source code:

- **Framework:** `astro.config.*` → Astro; `next.config.*` → Next.js;
  `wp-config.php` or `wp-content/` → WordPress; otherwise `index.html` at the root
  or in `public/` → plain HTML.
- **Same site:** the audited domain appears in the project's config (Astro `site`,
  a `metadataBase` or site URL constant, a `CNAME` file, `package.json` homepage, or
  WordPress `siteurl`).

If both match, offer to apply the top fixes. If they agree:

1. Open the matching guide: `fixes/astro.md`, `fixes/nextjs.md`,
   `fixes/wordpress.md` or `fixes/html.md`.
2. For each fix, show the file and the change, and ask before writing it. The user
   may approve a batch at once.
3. Never delete page content, never change text the user wrote without showing
   them, and don't commit unless they ask.
4. When done, suggest building and deploying, then running the audit again to see
   the scores change.

If the folder isn't the site's source, end after the report. Don't offer edits.

## Rules

- Never guess. No evidence means "couldn't verify", and it isn't scored.
- Never invent problems to make a report look thorough, or pad "What's already good".
- Explain any SEO term the first time you use it.
- Don't audit pages behind a login, and don't submit forms.
