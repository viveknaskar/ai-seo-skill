# Changelog

## 1.0.2 (2026-12-25)
- SEO-03 now also tests the URLs that sampling skipped because robots.txt disallows them, so blocked key pages can be caught.
- SEO-14 says exactly which 30 internal links to test and counts no response as broken.
- Check names in reports must be written as `SEO-01 · Name`.
- Added an eval harness in `eval/` that compares model audits with scripted ground truth (not part of the release ZIP).

## 1.0.1 (2026-12-22)
- Tightened rules found ambiguous on a real audit: written ranges for "roughly" in SEO-07 and SEO-08, a main-content definition, listing pages that hold product or card lists, and a stricter test for decorative images (SEO-10).
- Question headings must now start with a question word (AEO-01, AEO-02); comparisons written as bullets or headed sections score partial (AEO-04); SEO-15 counts links from a hub the main navigation links to.

## 1.0.0 (2026-12-21)
- Started the project: licence and the check-catalogue validator.
- Added the SEO, GEO and AEO check catalogue, scoring rules, report template and a reference scorer.
- Added the SKILL.md workflow and the Astro, Next.js, WordPress and HTML fix guides.
- Tightened page sampling and content-page rules so repeat audits score the same.
- Reworded AEO-08 to a countable rule: no sentence over 30 words in the first three paragraphs.
- Wrote the README and added an example report in `examples/`.
