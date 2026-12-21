# Direct answer checks (AEO)

Can the site win direct answers: featured snippets, AI answer boxes and voice
results? Record pass, partial, fail, couldn't verify or not applicable, with
evidence. Weights: 1 minor, 2 moderate, 3 important, 5 critical.

Note (December 2026): Google no longer shows FAQ rich results (retired May 2026)
or HowTo rich results (retired 2023). Don't promise them. Question-and-answer
content still helps snippets and AI answers because of the visible text, not
the markup.

### AEO-01 · Question-style headings
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: On each content page, count h2/h3 headings that start with a question word (How, What, Why, When, Where, Which, Who, Can, Do, Does, Is, Are, Should). A heading that only ends in "?" doesn't count ("Your Developer Story?").
Pass: Two or more question headings.
Partial: One question heading.
Fail: None.
Not applicable: Pages that aren't content pages (see SKILL.md).
Why it matters: Snippets and AI answers match a searcher's question to a heading that asks it.
Fix: Rephrase key section headings as the question the section answers.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-02 · A direct answer right after the question
Scope: per page
Weight: 5
Effort: medium
Needs raw HTML: no
Test: On each content page, take every question heading (as defined in AEO-01, including an h1 that starts with a question word) and read the first paragraph after it. Does that paragraph answer the question in about 60 words or fewer, before background or detail?
Pass: Every question heading on the page is answered this way.
Partial: At least half are.
Fail: Fewer than half are.
Not applicable: Content pages with no question headings, and pages that aren't content pages.
Why it matters: Answer engines quote the short passage that answers the question. Lead with it.
Fix: Put a two- or three-sentence answer first, then the detail.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-03 · Definitions up front
Scope: per page
Weight: 2
Effort: low
Needs raw HTML: no
Test: On each content page, find the page's main subject (from its h1 or title). Check whether the first two paragraphs say plainly what that subject is or what the page will answer, in one or two sentences.
Pass: Yes, in the first paragraph.
Partial: Only in the second paragraph, or only indirectly.
Fail: Neither paragraph says it.
Not applicable: Pages that aren't content pages (see SKILL.md).
Why it matters: "What is X" questions are answered from a clear early definition.
Fix: Open with "X is…" in plain words.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-04 · Steps as lists, comparisons as tables
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: On each content page, find any steps (a process done in order) or comparisons (several options measured on the same points). Check whether steps are in `<ol>`/`<ul>` and comparisons in `<table>`.
Pass: All of them are.
Partial: Some are; or steps are written as numbered headings ("1. …" as h3s) instead of a list; or a comparison is written as bullets or repeated headed sections instead of a table.
Fail: Steps and comparisons are only in plain paragraphs.
Not applicable: Content pages with no steps or comparisons, and pages that aren't content pages.
Why it matters: List and table snippets are taken directly from list and table markup.
Fix: Turn steps into numbered lists and side-by-side comparisons into tables.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-05 · Article markup on articles
Scope: per page
Weight: 2
Effort: low
Needs raw HTML: yes
Test: On each content page, look for Article, BlogPosting, NewsArticle or TechArticle JSON-LD with headline, author, datePublished and image.
Pass: Present with all four.
Partial: Present but incomplete.
Fail: Missing.
Not applicable: Pages that aren't content pages (see SKILL.md).
Why it matters: It tells search and AI systems exactly what the page is, who wrote it and when.
Fix: Add Article JSON-LD to the article layout.
Source: https://developers.google.com/search/docs/appearance/structured-data/article

### AEO-06 · Breadcrumbs
Scope: per page
Weight: 1
Effort: low
Needs raw HTML: yes
Test: On pages below the homepage, look for BreadcrumbList JSON-LD or a visible breadcrumb trail.
Pass: Both present.
Partial: One of the two.
Fail: Neither.
Not applicable: The site is a single page.
Why it matters: Breadcrumbs show where a page sits in the site and appear in search results.
Fix: Add a breadcrumb trail and matching BreadcrumbList markup.
Source: https://developers.google.com/search/docs/appearance/structured-data/breadcrumb

### AEO-07 · Visible FAQ sections where they fit
Scope: site
Weight: 1
Effort: medium
Needs raw HTML: no
Test: Look for a visible questions-and-answers section on the pages most likely to get questions (product, tool, service or pillar pages).
Pass: At least one such page has a real FAQ section with short answers.
Fail: None.
Not applicable: The site has no product, tool, service or pillar pages.
Why it matters: Short visible Q&A pairs are easy for answer engines and voice assistants to quote. FAQPage markup is optional; Google no longer shows FAQ rich results.
Fix: Add a short FAQ to the pages people ask about, using real questions.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-08 · Short sentences up front
Scope: per page
Weight: 2
Effort: medium
Needs raw HTML: no
Test: On each content page, take the first three paragraphs of the main content. Count the words in each sentence (split on . ? ! followed by a space; ignore code blocks).
Pass: No sentence over 30 words.
Partial: One or two sentences over 30 words.
Fail: Three or more sentences over 30 words.
Not applicable: Pages that aren't content pages (see SKILL.md).
Why it matters: Voice assistants and answer boxes read out or quote short passages; short sentences survive that.
Fix: Split long sentences. While you're there, explain any technical term the first time it appears (this isn't scored, because which terms need explaining depends on the reader).
Source: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
