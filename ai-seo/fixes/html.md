# Fixing issues in a plain HTML or static site

The fallback for sites without a known framework, including static site generators
the skill doesn't know. If you can tell which generator it is (Hugo, Jekyll, Eleventy
and so on), look for its layout or template folder and change the shared template
instead of every page.

- **The `<head>`**: in each `.html` file, or in the shared header template. Add or fix
  `<title>`, `<meta name="description">`, `<link rel="canonical">`, the viewport tag,
  Open Graph tags and JSON-LD `<script type="application/ld+json">` blocks.
- **Language**: `<html lang="…">` on every page.
- **robots.txt, sitemap.xml and llms.txt**: plain files at the site root. If there's
  no generator to make the sitemap, write it by hand from the list of pages.
- **Images**: add `alt`, `width` and `height` to each `<img>`.
- **Edits across many pages**: show the user the list of files first and change them
  only after they agree.
