# Fixing issues in a WordPress site

Most fixes in WordPress are settings, not code. Prefer settings and an SEO plugin
the site already uses, over editing theme files.

- **Check for an SEO plugin first** (Yoast SEO, Rank Math, All in One SEO, SEOPress).
  If one is active, make title, description, canonical, Open Graph, sitemap,
  breadcrumb and schema fixes in its settings, and say which screen to use.
- **Indexing**: Settings → Reading → "Discourage search engines" must be unchecked.
  This adds noindex to the whole site.
- **robots.txt**: WordPress makes a virtual one. Edit it with the SEO plugin, or
  upload a real `robots.txt` to the site root.
- **Sitemap**: WordPress serves `/wp-sitemap.xml`; SEO plugins often replace it
  with `/sitemap_index.xml`. Make sure robots.txt lists the one in use.
- **llms.txt**: upload a static file to the site root, or use a plugin that makes one.
- **Authors and dates**: set each user's display name and bio, and make sure the
  theme shows the byline and dates. Theme changes belong in a child theme.
- **Images**: fill in the alt text field in the Media Library.

Never edit files in the parent theme or `wp-admin`. If the user isn't running this
inside the site's files, list the settings to change instead of editing anything.
