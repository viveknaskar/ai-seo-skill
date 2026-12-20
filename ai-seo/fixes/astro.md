# Fixing issues in an Astro site

Find where things live before editing. Astro projects vary; look, don't assume.

- **The `<head>`**: usually a layout in `src/layouts/` (for example `BaseLayout.astro`
  or `Layout.astro`), sometimes a `BaseHead.astro` component in `src/components/`.
  Titles, descriptions, canonical links, Open Graph tags, the viewport tag and JSON-LD
  go here, filled from each page's props or frontmatter.
- **Site URL**: `site` in `astro.config.mjs`. Canonical and Open Graph URLs should be
  built from `new URL(Astro.url.pathname, Astro.site)`.
- **Sitemap**: the `@astrojs/sitemap` integration in `astro.config.mjs` (it needs `site`
  set). It writes `sitemap-index.xml`, so robots.txt should point there.
- **robots.txt and llms.txt**: static files in `public/`, or endpoints such as
  `src/pages/robots.txt.ts` and `src/pages/llms.txt.ts` that build them from content.
- **Blog posts**: content collections in `src/content/` with a schema in
  `src/content.config.ts` (or `src/content/config.ts`). Add fields such as `author`,
  `pubDate` and `updatedDate` there, then use them in the post layout for bylines,
  visible dates and Article JSON-LD.
- **JSON-LD**: render it in the layout as
  `<script type="application/ld+json" set:html={JSON.stringify(data)} />`.
- **Images**: prefer `astro:assets` `<Image />`, which sets width and height; pass `alt`.

After changes, run the project's build (`npm run build`) and check the output in `dist/`.
