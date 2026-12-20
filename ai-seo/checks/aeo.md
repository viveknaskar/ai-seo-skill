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
Test: On content pages, count h2/h3 headings phrased as the questions people search for ("How do I…", "What is…", "Why does…").
Pass: Most how-to or explainer pages have at least two question headings.
Partial: Some do.
Fail: None do.
Not applicable: The sample has no how-to or explainer pages.
Why it matters: Snippets and AI answers match a searcher's question to a heading that asks it.
Fix: Rephrase key section headings as the question the section answers.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-02 · A direct answer right after the question
Scope: per page
Weight: 5
Effort: medium
Needs raw HTML: no
Test: For each question heading, read the first paragraph under it. Does it answer in about 40–60 words before going into detail?
Pass: Most question headings are followed by a short, direct answer.
Partial: Some are; others open with background.
Fail: Answers are buried or missing.
Not applicable: No question headings (see AEO-01).
Why it matters: Answer engines quote the short passage that answers the question. Lead with it.
Fix: Put a two- or three-sentence answer first, then the detail.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-03 · Definitions up front
Scope: per page
Weight: 2
Effort: low
Needs raw HTML: no
Test: On pages about a concept or tool, check whether the first paragraph says what it is in one or two sentences.
Pass: Yes on most such pages.
Partial: On some.
Fail: The topic is never plainly defined.
Not applicable: No concept or tool pages in the sample.
Why it matters: "What is X" questions are answered from a clear early definition.
Fix: Open with "X is…" in plain words.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-04 · Steps as lists, comparisons as tables
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: Where the page describes a process or compares options, check for `<ol>`/`<ul>` and `<table>` rather than long paragraphs.
Pass: Processes use lists and comparisons use tables.
Partial: Mixed.
Fail: Steps and comparisons are buried in paragraphs.
Not applicable: No processes or comparisons on the page.
Why it matters: List and table snippets are taken directly from list and table markup.
Fix: Turn steps into numbered lists and side-by-side comparisons into tables.
Source: https://developers.google.com/search/docs/appearance/featured-snippets

### AEO-05 · Article markup on articles
Scope: per page
Weight: 2
Effort: low
Needs raw HTML: yes
Test: On article-type pages, look for Article, BlogPosting or NewsArticle JSON-LD with headline, author, datePublished and image.
Pass: Present with all four.
Partial: Present but incomplete.
Fail: Missing.
Not applicable: No article-type pages in the sample.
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

### AEO-08 · Short, plain sentences
Scope: per page
Weight: 2
Effort: medium
Needs raw HTML: no
Test: Read the opening section of sampled content pages. Note sentences longer than ~30 words and unexplained jargon.
Pass: Mostly short sentences, jargon explained.
Partial: Some long or dense passages.
Fail: Mostly long, dense sentences.
Why it matters: Voice assistants and answer boxes read out or quote short passages; plain sentences survive that.
Fix: Split long sentences and explain terms the first time they appear.
Source: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
