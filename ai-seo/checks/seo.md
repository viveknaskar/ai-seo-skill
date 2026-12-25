# Search checks (SEO)

Can Google and Bing crawl, index and rank the site? Run every check below. Record
pass, partial, fail, couldn't verify or not applicable, with the evidence you saw.
Weights: 1 minor, 2 moderate, 3 important, 5 critical.

### SEO-01 · Pages load without errors
Scope: per page
Weight: 5
Effort: medium
Needs raw HTML: no
Test: Request each sampled page and note the final HTTP status after redirects.
Pass: Every sampled page ends on 200.
Partial: Some pages need more than one redirect hop before the 200.
Fail: Any sampled page ends on 4xx or 5xx, or redirects in a loop.
Why it matters: Search engines drop pages that error, and long redirect chains waste crawl effort.
Fix: Repair or remove broken pages, and point redirects straight at the final URL.
Source: https://developers.google.com/search/docs/crawling-indexing/http-network-errors

### SEO-02 · HTTPS everywhere
Scope: site
Weight: 3
Effort: low
Needs raw HTML: no
Test: Request the http:// homepage and check where it ends up; look at sampled page URLs.
Pass: http:// redirects to https:// and every sampled page is served over HTTPS.
Fail: Any page is served over plain HTTP without redirecting.
Why it matters: HTTPS is a ranking signal and browsers warn visitors away from HTTP pages.
Fix: Serve the site over HTTPS and add a permanent (301) redirect from HTTP.
Source: https://developers.google.com/search/docs/crawling-indexing/http-network-errors

### SEO-03 · robots.txt is valid and doesn't block key pages
Scope: site
Weight: 5
Effort: low
Needs raw HTML: no
Test: Fetch /robots.txt. Check the rules for Googlebot, Bingbot and `*` against the homepage and the sampled pages. Then count the skipped candidates (the sitemap or homepage URLs that sampling dropped because robots.txt disallows them). Skipped candidates whose path starts with /login, /signin, /admin, /wp-admin, /cart, /checkout, /search, /account or /api are expected and don't count. Count everything else, whatever it is.
Pass: The file exists (or is a clean 404), the homepage is allowed, and no skipped candidates count.
Partial: The homepage is allowed, but one or more skipped candidates count (fewer than half of all candidates), or CSS or JS folders the pages need are blocked.
Fail: The homepage is disallowed, half or more of all candidates are disallowed, or robots.txt returns 5xx.
Why it matters: A blocked page can't be crawled, so its content can't rank.
Fix: Remove the Disallow rules that cover public pages and their CSS/JS.
Source: https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec

### SEO-04 · XML sitemap exists and is listed
Scope: site
Weight: 3
Effort: low
Needs raw HTML: no
Test: Look for a Sitemap line in robots.txt, then try /sitemap.xml and /sitemap-index.xml. Check that it parses and lists sampled pages.
Pass: A sitemap is listed in robots.txt, parses as XML, and contains the sampled pages.
Partial: A sitemap exists but isn't listed in robots.txt, or misses some sampled pages.
Fail: No sitemap found, or it doesn't parse.
Why it matters: Sitemaps help search engines find every page, especially new or poorly linked ones.
Fix: Generate a sitemap and add `Sitemap: https://<domain>/sitemap.xml` to robots.txt.
Source: https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview

### SEO-05 · Pages are indexable
Scope: per page
Weight: 5
Effort: low
Needs raw HTML: yes
Test: Check each page's `<meta name="robots">`, `<meta name="googlebot">` and the X-Robots-Tag header for noindex.
Pass: No sampled page that should rank carries noindex.
Fail: Any sampled content page carries noindex.
Why it matters: noindex removes a page from search results entirely.
Fix: Remove noindex from pages meant to be found; keep it only on pages like search results or thank-you pages.
Source: https://developers.google.com/search/docs/crawling-indexing/block-indexing

### SEO-06 · Canonical link
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: Find `<link rel="canonical">` in the head. Compare it with the page's own final URL.
Pass: Exactly one canonical, an absolute URL, pointing at the page itself (or a deliberate preferred copy).
Partial: Canonical present but relative, or it points to a different page with no obvious reason.
Fail: No canonical link, or more than one.
Why it matters: It tells search engines which URL to rank when the same content is reachable at several URLs.
Fix: Add one absolute canonical link per page, normally to its own clean URL.
Source: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls

### SEO-07 · Title tags
Scope: per page
Weight: 5
Effort: low
Needs raw HTML: yes
Test: Read each page's `<title>`. Compare titles across sampled pages.
Pass: Every page has a title that describes it, is unique among sampled pages, and is 30–65 characters (20–75 is close enough).
Partial: Titles exist but some are duplicated, generic ("Home"), or shorter than 20 or longer than 75 characters.
Fail: Any sampled page has no title or an empty one.
Why it matters: The title is the main headline in search results and a strong clue to what the page is about.
Fix: Write a specific title per page: the topic first, then the site name.
Source: https://developers.google.com/search/docs/appearance/title-link

### SEO-08 · Meta descriptions
Scope: per page
Weight: 2
Effort: low
Needs raw HTML: yes
Test: Read each page's `<meta name="description">`.
Pass: Every page has a unique description that summarises it, 70–160 characters (60–170 is close enough).
Partial: Descriptions exist but some are duplicated, or shorter than 60 or longer than 170 characters.
Fail: Most sampled pages have no description.
Why it matters: Search engines often use it as the snippet under the title, which affects clicks.
Fix: Write a one- or two-sentence summary per page.
Source: https://developers.google.com/search/docs/appearance/snippet

### SEO-09 · One h1 and a sensible heading outline
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: List each page's h1–h3 headings in order.
Pass: One h1 that names the page topic, and h2/h3 used in order without skipping levels.
Partial: One h1, but levels are skipped or headings are used only for styling.
Fail: No h1, or several competing h1s.
Why it matters: Headings show search engines and AI systems how the page is organised.
Fix: Give each page one h1 and nest sections under h2 and h3.
Source: https://developers.google.com/search/docs/fundamentals/seo-starter-guide

### SEO-10 · Image alt text
Scope: per page
Weight: 2
Effort: medium
Needs raw HTML: yes
Test: Count content `<img>` elements and how many have meaningful alt text. An image with `alt=""` counts as decorative (left out of the count) only if it has `role="presentation"` or `aria-hidden="true"`, or it is a thumbnail or product picture inside a card or link whose text already names it. Any other image with `alt=""`, such as a photo in an article, counts as missing alt text.
Pass: At least 90% of content images have meaningful alt text.
Partial: 50–89% do.
Fail: Under 50% do.
Not applicable: The page has no content images.
Why it matters: Alt text is how search engines understand images, and it's essential for screen-reader users.
Fix: Describe what each content image shows, in a few words.
Source: https://developers.google.com/search/docs/appearance/google-images

### SEO-11 · Mobile viewport
Scope: per page
Weight: 3
Effort: low
Needs raw HTML: yes
Test: Look for `<meta name="viewport" content="width=device-width, ...">`.
Pass: Present on every sampled page.
Fail: Missing on any sampled page.
Why it matters: Google ranks the mobile version of pages; without a viewport tag pages render as tiny desktop layouts.
Fix: Add `<meta name="viewport" content="width=device-width, initial-scale=1">` to the head.
Source: https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing

### SEO-12 · Page language declared
Scope: per page
Weight: 1
Effort: low
Needs raw HTML: yes
Test: Check the `lang` attribute on `<html>`.
Pass: Present and a valid language code that matches the content.
Fail: Missing or wrong.
Why it matters: It helps search engines serve the page to the right audience and helps screen readers.
Fix: Set `<html lang="en">` (or the right code) in the base layout.
Source: https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites

### SEO-13 · Social sharing cards
Scope: per page
Weight: 1
Effort: low
Needs raw HTML: yes
Test: Look for og:title, og:description, og:image and twitter:card.
Pass: All four present on sampled pages.
Partial: Some present.
Fail: None present.
Why it matters: Good link previews get more shares and clicks, which bring visitors and links.
Fix: Add Open Graph and Twitter card tags to the base layout, filled per page.
Source: https://ogp.me/

### SEO-14 · No broken internal links
Scope: site
Weight: 3
Effort: medium
Needs raw HTML: yes
Test: Collect internal links (same host, pages only, not images, CSS, JS, PDFs or feeds) from the sampled pages, taking pages in sample order and links in page order, and ignoring fragments and trailing slashes when removing duplicates. Request the first 30 (HEAD, or GET if HEAD fails). A request that gets no response counts as broken. N/A when the sample has no internal links.
Pass: None return 4xx or 5xx.
Partial: One or two broken.
Fail: Three or more broken.
Why it matters: Broken links waste crawl effort and lose visitors.
Fix: Update or remove links to pages that no longer exist, or redirect the old URLs.
Source: https://developers.google.com/search/docs/crawling-indexing/links-crawlable

### SEO-15 · Pages are linked, not orphaned
Scope: site
Weight: 2
Effort: medium
Needs raw HTML: yes
Test: For pages sampled from the sitemap, check whether the homepage or another sampled page links to them. For a page that isn't, if the main navigation links to a hub on its parent path (for example `/interview-prep/` for `/interview-prep/java/`), fetch that hub once and count its links.
Pass: Every sampled sitemap page is linked from at least one other sampled page or the main navigation.
Partial: A few aren't.
Fail: Most sitemap pages aren't linked from anywhere you sampled.
Why it matters: Search engines judge importance partly by internal links; orphaned pages rank poorly.
Fix: Link important pages from navigation, hubs or related-post sections.
Source: https://developers.google.com/search/docs/crawling-indexing/links-crawlable

### SEO-16 · No obvious page-weight red flags
Scope: per page
Weight: 1
Effort: medium
Needs raw HTML: yes
Test: From the HTML, note images without width/height, very large HTML (over ~1 MB), and many render-blocking scripts in the head (no async/defer).
Pass: None of these on sampled pages.
Partial: One kind of issue on some pages.
Fail: Several kinds of issue across pages.
Why it matters: Slow pages hurt rankings (Core Web Vitals) and visitors leave. This is a rough sign, not a measurement.
Fix: Set image dimensions, compress images, defer non-critical scripts. Measure properly with PageSpeed Insights.
Source: https://developers.google.com/search/docs/appearance/core-web-vitals
