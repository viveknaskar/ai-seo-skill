# AI SEO report: example.com

> **Illustration only.** example.com is a made-up coffee blog. This report shows the
> format and level of detail of a real audit; it isn't a real site. The scores were
> worked out with the same formula as `ai-seo/scoring.md`.

Audited 2026-12-21 · 11 pages checked · Quick audit · Fetched as raw HTML

## Scores

| Area | Score | What it means |
|---|---:|---|
| Search (Google, Bing) | 90 | Can it be found and ranked? |
| AI citations (GEO) | 69 | Will ChatGPT, Perplexity, Claude and AI Overviews quote it? |
| Direct answers (AEO) | 44 | Can it win snippets and voice answers? |

The basics are solid. The weak spots are the things that help AI tools and answer
boxes understand who wrote the site and pick out a clear answer.

## Fix these first

1. **Tell AI tools who runs the site** · medium impact · about 15 minutes
   - Why: Structured data (a small block of code that labels facts for machines) is how
     an AI tool learns that "Example Coffee" is an organisation, not just a phrase. Without it,
     answers that mention you can mix you up with others.
   - Where: The whole site. No page has `Organization` markup.
   - How: Add one `<script type="application/ld+json">` block to the homepage with
     `@type: Organization`, your `name`, `url`, `logo` and your social profile links in `sameAs`.

2. **Let PerplexityBot crawl the site** · high impact · about 15 minutes
   - Why: A page an AI search bot can't crawl won't be shown or cited in that engine's answers.
   - Where: `robots.txt` has `User-agent: PerplexityBot` followed by `Disallow: /`.
     OAI-SearchBot and Claude-SearchBot are allowed.
   - How: Delete that group, or change it to `Allow: /`. Training bots (GPTBot and similar)
     can stay blocked; that is your choice and doesn't affect being cited.

3. **Put the answer straight after the question** · high impact · about 1 hour
   - Why: Answer boxes and voice assistants lift the first sentence or two under a heading.
     If that sentence is a lead-in, they skip your page.
   - Where: 6 of 7 articles, for example
     [/blog/grind-size/](https://example.com/blog/grind-size/), under "How fine should I grind for pour-over?"
     the first sentence is "Grinding is a topic coffee lovers have strong feelings about."
   - How: Start each section with the answer in one or two sentences ("Use a medium-coarse grind,
     like coarse sand, for pour-over."), then explain.

4. **Phrase headings as the question people ask** · medium impact · about 15 minutes
   - Why: People and AI tools search in questions; a matching heading shows the section answers it.
   - Where: 5 of 7 articles, for example "Grind size" in
     [/blog/grind-size/](https://example.com/blog/grind-size/) and "Storage" in
     [/guides/storing-beans/](https://example.com/guides/storing-beans/).
   - How: Rename to "What grind size is best for pour-over?" and "How long do coffee beans stay fresh?".

5. **List the sitemap in robots.txt** · medium impact · about 15 minutes
   - Why: Search engines find new pages faster when the sitemap is announced.
   - Where: `/sitemap.xml` exists and is valid, but `robots.txt` doesn't mention it.
   - How: Add the line `Sitemap: https://example.com/sitemap.xml` to `robots.txt`.

6. **Mark up articles as articles** · low impact · about 15 minutes
   - Why: `Article` markup states the headline, author and dates in a form machines read without guessing.
   - Where: 5 of 7 articles, for example [/guides/pour-over/](https://example.com/guides/pour-over/).
   - How: Add `Article` JSON-LD with `headline`, `author`, `datePublished` and `dateModified`
     that match what the page shows.

7. **Open articles with a one-line definition** · low impact · about 15 minutes
   - Why: "X is Y" in the first paragraph is the easiest thing for a snippet to quote.
   - Where: 4 of 7 articles, for example [/blog/espresso-at-home/](https://example.com/blog/espresso-at-home/).
   - How: Begin with a sentence such as "Espresso is coffee brewed by forcing hot water through
     finely ground beans at high pressure."

8. **Show who wrote each article** · medium impact · about 1 hour
   - Why: Named authors with a short bio are a signal AI tools use to decide whom to trust.
   - Where: 5 of 7 articles have no author on the page, for example
     [/blog/best-beans-2026/](https://example.com/blog/best-beans-2026/).
   - How: Add a byline ("By Sam Lee") linking to a short author page.

9. **Add breadcrumbs** · low impact · about 15 minutes
   - Why: Breadcrumbs show where a page sits on the site and can replace the raw URL in results.
   - Where: All 7 articles.
   - How: Add a visible trail such as Home › Guides › Pour-over, plus `BreadcrumbList` markup.

10. **Add an `llms.txt` file** · low impact · about 15 minutes
    - Why: It's a plain-text guide to your best pages for AI tools. Support varies, so the weight is small.
    - Where: `/llms.txt` returns 404.
    - How: Create it at the site root with your site name, a one-line summary, and links to your main guides.

The other 13 partial or failed checks are in "Every check" below.

## What's already good

- Every sampled page loads over HTTPS with no errors, and none is blocked from indexing.
- `robots.txt` is valid and doesn't block any sampled page.
- The main text is in the HTML, not built by JavaScript, so crawlers and AI bots can read it.
- No page uses `nosnippet` or `max-snippet` limits, so Google may use your text in AI Overviews.
- The site name is written the same way everywhere ("Example Coffee").
- About and contact pages exist and are linked from the homepage.
- No broken internal links, and every sampled page is linked from somewhere.

## Couldn't verify

Nothing: every check could be verified.

## AI crawler access

| Bot | Purpose | Allowed? |
|---|---|---|
| OAI-SearchBot | ChatGPT search | yes |
| Claude-SearchBot | Claude search | yes |
| PerplexityBot | Perplexity search | **no** |
| GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot | Model training (not scored) | GPTBot and CCBot blocked; the others allowed |

## Every check

<details>
<summary>All 36 checks with results</summary>

Pages sampled (11): `/`, `/about/`, `/contact/`, `/blog/` (listing), and 7 articles:
`/blog/cold-brew-guide/`, `/blog/grind-size/`, `/blog/best-beans-2026/`,
`/blog/espresso-at-home/`, `/guides/water-quality/`, `/guides/storing-beans/`,
`/guides/pour-over/`. The listing, about, contact and homepage are "not applicable" for
checks that apply only to articles.

| Check | Result | Evidence |
|---|---|---|
| SEO-01 · Pages load without errors | pass | 11 of 11 returned 200, no redirect chains |
| SEO-02 · HTTPS everywhere | pass | `http://` redirects to `https://` in one hop |
| SEO-03 · robots.txt is valid and doesn't block key pages | pass | `User-agent: *` / `Disallow: /admin/` only |
| SEO-04 · XML sitemap exists and is listed | partial | `/sitemap.xml` valid (84 URLs); not named in robots.txt |
| SEO-05 · Pages are indexable | pass | No `noindex` on any sampled page |
| SEO-06 · Canonical link | partial (9 of 11) | Missing on `/blog/` and `/contact/` |
| SEO-07 · Title tags | partial (8 pass, 3 partial) | Three titles over 65 characters, e.g. `/blog/best-beans-2026/` (78) |
| SEO-08 · Meta descriptions | partial (6 pass, 5 fail) | No description on `/blog/`, `/contact/` and three articles |
| SEO-09 · One h1 and a sensible heading outline | partial (9 pass, 2 partial) | `/guides/water-quality/` jumps from h2 to h4 |
| SEO-10 · Image alt text | partial (5 pass, 2 partial, 4 n/a) | 3 of 9 images on `/blog/cold-brew-guide/` have empty alt |
| SEO-11 · Mobile viewport | pass | `width=device-width, initial-scale=1` everywhere |
| SEO-12 · Page language declared | pass | `<html lang="en">` everywhere |
| SEO-13 · Social sharing cards | partial (4 pass, 7 fail) | `og:title` present, no `og:image` on 7 pages |
| SEO-14 · No broken internal links | pass | 0 broken of 212 internal links checked |
| SEO-15 · Pages are linked, not orphaned | pass | Every sampled page has an inbound link |
| SEO-16 · No obvious page-weight red flags | partial (10 pass, 1 partial) | `/blog/cold-brew-guide/` loads a 2.8 MB hero image |
| GEO-01 · AI search crawlers are allowed | partial | PerplexityBot disallowed; other two allowed |
| GEO-02 · Pages aren't hidden from AI Overviews | pass | No `nosnippet` or `max-snippet` on any page |
| GEO-03 · Main content is in the HTML | pass | Article text present in the raw HTML on every page |
| GEO-04 · llms.txt | fail | `/llms.txt` returns 404 |
| GEO-05 · Organisation or person identity in structured data | fail | No `Organization` or `Person` JSON-LD on the homepage or about page |
| GEO-06 · Consistent name across the site | pass | "Example Coffee" in titles, footer and about page |
| GEO-07 · Visible authors | partial (2 pass, 5 fail, 4 n/a) | Byline only on `/blog/grind-size/` and `/guides/pour-over/` |
| GEO-08 · Published and updated dates | partial (3 pass, 2 partial, 2 fail, 4 n/a) | No date on `/guides/water-quality/` and `/guides/storing-beans/` |
| GEO-09 · Specific, checkable facts | partial (4 pass, 3 partial, 4 n/a) | "Brew at the right temperature" with no number on `/blog/cold-brew-guide/` |
| GEO-10 · Sections that stand on their own | partial (5 pass, 2 partial, 4 n/a) | Two sections open with "As mentioned above" |
| GEO-11 · About and contact pages | pass | Both linked from the homepage footer |
| GEO-12 · Markup matches the visible page | pass | 5 pages with JSON-LD; values match the visible text; 6 n/a |
| AEO-01 · Question-style headings | partial (2 pass, 2 partial, 3 fail, 4 n/a) | "Grind size" and "Storage" are topic labels |
| AEO-02 · A direct answer right after the question | partial (1 pass, 4 partial, 2 fail, 4 n/a) | `/blog/grind-size/` opens with a lead-in, not an answer |
| AEO-03 · Definitions up front | partial (3 pass, 4 fail, 4 n/a) | `/blog/espresso-at-home/` never defines espresso |
| AEO-04 · Steps as lists, comparisons as tables | partial (4 pass, 2 partial, 5 n/a) | Pour-over steps written as a paragraph on `/guides/pour-over/` |
| AEO-05 · Article markup on articles | partial (2 pass, 5 fail, 4 n/a) | No `Article` JSON-LD on 5 of 7 articles |
| AEO-06 · Breadcrumbs | fail | No breadcrumb trail or `BreadcrumbList` on any article |
| AEO-07 · Visible FAQ sections where they fit | fail | No FAQ section on any guide that answers common questions |
| AEO-08 · Short sentences up front | partial (4 pass, 1 partial, 2 fail, 4 n/a) | `/blog/best-beans-2026/` has three sentences over 30 words in its first paragraphs |

</details>

---

Generated by [ai-seo](https://github.com/viveknaskar/ai-seo-skill). Scores come from fixed checks and weights, so re-run after fixing to see the change.
