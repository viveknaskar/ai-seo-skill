# Fixing issues in a Next.js site

Check which router the project uses first: an `app/` folder is the App Router,
`pages/` is the Pages Router.

**App Router**
- **Titles, descriptions, canonical, Open Graph**: the `metadata` export or
  `generateMetadata()` in `app/layout.tsx` and each `page.tsx`. Set `metadataBase` in
  the root layout so relative URLs become absolute, and `alternates.canonical` per page.
- **robots.txt**: `app/robots.ts` returning rules and the sitemap URL.
- **Sitemap**: `app/sitemap.ts` returning every public URL.
- **llms.txt**: a static file at `public/llms.txt`, or a route handler at
  `app/llms.txt/route.ts`.
- **JSON-LD**: render `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />`
  in the page or layout component.
- **Language**: `<html lang="en">` in `app/layout.tsx`.

**Pages Router**
- Head tags go in `next/head` per page, or in `pages/_document.tsx` for site-wide ones.
- Put robots.txt, the sitemap and llms.txt in `public/`, or generate them at build time.

**Static export** (`output: 'export'` in `next.config.*`): `robots.ts` and
`sitemap.ts` still work, but they must not depend on request data.

**Content only in JavaScript** (GEO-03): move data fetching to server components or
`generateStaticParams`, so the HTML is complete without running JavaScript.

After changes, run the project's build and check the generated HTML.
