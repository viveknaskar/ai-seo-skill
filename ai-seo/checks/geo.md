# AI citation checks (GEO)

Will AI search (ChatGPT search, Perplexity, Claude, Google AI Overviews and AI Mode)
find the site, understand it and quote it? Record pass, partial, fail, couldn't
verify or not applicable, with evidence. Weights: 1 minor, 2 moderate, 3 important, 5 critical.

Bot names change. These were checked against each vendor's docs in December 2026.

| Purpose | robots.txt tokens |
|---|---|
| AI search (scored) | OAI-SearchBot, Claude-SearchBot, PerplexityBot; Google AI Overviews/AI Mode use Googlebot |
| User-requested fetches (reported) | ChatGPT-User, Claude-User, Perplexity-User |
| Model training (reported, never scored) | GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot |

Blocking training bots is a legitimate choice and doesn't stop a site being cited.
Report it as information only.

### GEO-01 · AI search crawlers are allowed
Scope: site
Weight: 5
Effort: low
Needs raw HTML: no
Test: Read robots.txt. For OAI-SearchBot, Claude-SearchBot and PerplexityBot, apply the group that names the bot, or `*` if none does, to the homepage and sampled pages.
Pass: All three may crawl the homepage and sampled pages.
Partial: One or two are blocked, or only some sections are blocked.
Fail: All three are blocked, or `*` blocks everything and none is allowed by name.
Why it matters: A page an AI search bot can't crawl won't be shown or cited in that engine's answers.
Fix: Remove the Disallow rules for these bots, or add an explicit `Allow: /` group for each.
Source: https://developers.openai.com/api/docs/bots ; https://support.claude.com/en/articles/8896518 ; https://docs.perplexity.ai/docs/resources/perplexity-crawlers

### GEO-02 · Pages aren't hidden from AI Overviews
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: Look for `nosnippet`, `max-snippet:0` or very small max-snippet values in robots meta tags and X-Robots-Tag headers, and `data-nosnippet` around main content.
Pass: None on sampled content pages.
Partial: Used on parts of pages, or a low max-snippet on some pages.
Fail: nosnippet or max-snippet:0 on sampled content pages.
Why it matters: Google uses these snippet controls to decide whether a page can feed AI Overviews and AI Mode.
Fix: Remove snippet limits from pages you want quoted; keep them only where you really mean it.
Source: https://developers.google.com/search/docs/appearance/ai-features

### GEO-03 · Main content is in the HTML, not only in JavaScript
Scope: per page
Weight: 5
Effort: high
Needs raw HTML: yes
Test: Compare the raw HTML body text with what the page is about. Look for the main heading and the first paragraphs in the raw response.
Pass: The heading and main text are present in the raw HTML.
Partial: Some content is present but key parts only appear after JavaScript runs.
Fail: The raw HTML is an empty app shell.
Why it matters: Many AI crawlers don't run JavaScript, so content that only appears after it runs is invisible to them.
Fix: Use server-side rendering or static generation for content pages.
Source: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics

### GEO-04 · llms.txt
Scope: site
Weight: 1
Effort: low
Needs raw HTML: no
Test: Fetch /llms.txt. Check that it's plain text or Markdown starting with an `# ` title, then a short summary and lists of links to key pages.
Pass: Present, well formed and links resolve to real pages.
Partial: Present but malformed, or most links are broken.
Fail: Missing.
Why it matters: An optional, low-cost guide to the site for AI tools and agents. No major AI search engine says it uses it for ranking, so it carries a low weight.
Fix: Add /llms.txt with the site name, a one-paragraph summary and links to the most useful pages.
Source: https://llmstxt.org/

### GEO-05 · Organisation or person identity in structured data
Scope: site
Weight: 3
Effort: low
Needs raw HTML: yes
Test: Look in the homepage JSON-LD for Organization, Person or WebSite with name, url, logo or image, and sameAs links to official profiles.
Pass: Present with name, url and at least two sameAs profiles.
Partial: Present but missing sameAs or logo.
Fail: No identity markup.
Why it matters: It helps search and AI systems recognise who is behind the site and connect it to the same entity elsewhere.
Fix: Add an Organization or Person JSON-LD block to the homepage.
Source: https://developers.google.com/search/docs/appearance/structured-data/organization

### GEO-06 · Consistent name across the site
Scope: site
Weight: 2
Effort: low
Needs raw HTML: yes
Test: Compare the site or brand name in titles, og:site_name, JSON-LD and the footer.
Pass: The same name everywhere.
Partial: Minor variations.
Fail: Clearly different names.
Why it matters: AI systems build a picture of an entity from repeated, matching mentions; mixed names split it.
Fix: Pick one name and use it in every place listed above.
Source: https://developers.google.com/search/docs/appearance/site-names

### GEO-07 · Visible authors
Scope: per page
Weight: 3
Effort: medium
Needs raw HTML: yes
Test: On each content page, look for a visible byline and an author link or author markup (`author` in Article JSON-LD).
Pass: A named author who links to an author or about page, or has author markup.
Partial: A name only, with no link or markup.
Fail: No author shown.
Not applicable: Pages that aren't content pages (see SKILL.md).
Why it matters: Clear authorship is part of how people and systems judge whether content is trustworthy enough to quote.
Fix: Add bylines that link to an author page, and `author` in Article markup.
Source: https://developers.google.com/search/docs/fundamentals/creating-helpful-content

### GEO-08 · Published and updated dates
Scope: per page
Weight: 2
Effort: low
Needs raw HTML: yes
Test: On each content page, look for a visible date and datePublished/dateModified in markup.
Pass: Visible date and matching markup.
Partial: Only one of the two.
Fail: No date.
Not applicable: Pages that aren't content pages (see SKILL.md).
Why it matters: AI answers favour current sources, and dates show freshness.
Fix: Show the published date (and updated date when it changes) and add them to Article markup.
Source: https://developers.google.com/search/docs/appearance/publication-dates

### GEO-09 · Specific, checkable facts
Scope: per page
Weight: 3
Effort: high
Needs raw HTML: no
Test: On each content page, read the main content. Count concrete details (numbers, named tools or people, versions, dates, worked examples) and links to outside sources.
Pass: Five or more concrete details and at least one source link.
Partial: Five or more concrete details but no source links, or two to four details.
Fail: One or none.
Not applicable: Pages that aren't content pages (see SKILL.md).
Why it matters: AI answers quote passages that state something specific; vague text gives them nothing to cite.
Fix: Add the concrete detail: figures, version numbers, real examples, and links to where facts came from.
Source: https://developers.google.com/search/docs/fundamentals/creating-helpful-content

### GEO-10 · Sections that stand on their own
Scope: per page
Weight: 2
Effort: medium
Needs raw HTML: no
Test: On each content page, read the first sentence under each h2. Does it name its subject, rather than leaning on "this", "it" or "as above" for something outside the section?
Pass: Every h2 section does.
Partial: At least half do.
Fail: Fewer than half do.
Not applicable: Content pages with no h2s in the main content, and pages that aren't content pages.
Why it matters: AI systems lift single passages; a passage that names its subject can be quoted accurately.
Fix: Open each section with a sentence that states its point and names the subject.
Source: https://developers.google.com/search/docs/appearance/ai-features

### GEO-11 · About and contact pages
Scope: site
Weight: 2
Effort: low
Needs raw HTML: no
Test: Look for an about page and a contact page linked from the navigation or footer. A contact page is a page named contact ("Contact", "Contact us", "Get in touch"), or a support or help page that shows an email address, a phone number or a contact form. A mailto link alone doesn't count.
Pass: Both exist and are linked site-wide.
Partial: One exists, or they exist but aren't linked.
Fail: Neither exists.
Why it matters: They show a real, accountable publisher, which supports trust.
Fix: Add a short about page and a contact page, linked from the footer.
Source: https://developers.google.com/search/docs/fundamentals/creating-helpful-content

### GEO-12 · Markup matches the visible page
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: Compare JSON-LD values (headline, author, dates, prices, questions) with what the page visibly shows.
Pass: Everything in the markup appears on the page.
Partial: Small mismatches.
Fail: Markup describes content that isn't on the page.
Not applicable: The page has no structured data.
Why it matters: Search engines ignore or penalise markup that doesn't match the page, and AI systems trust it less.
Fix: Generate markup from the same data that renders the page.
Source: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
