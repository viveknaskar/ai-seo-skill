<div align="center">

# ai-seo

### Is your site ready for Google *and* for ChatGPT?

An agent skill that audits any website for **search**, **AI citations** and **direct answers**,<br>
then hands you a scored report and a ranked list of what to fix first.

[![Latest release](https://img.shields.io/github/v/release/viveknaskar/ai-seo-skill?color=2ea44f)](https://github.com/viveknaskar/ai-seo-skill/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Checks](https://img.shields.io/badge/checks-36-orange)
![No API keys](https://img.shields.io/badge/API%20keys-none-lightgrey)

[Install](#install-about-a-minute) · [Try it](#try-it) · [Example report](examples/ai-seo-report-example.com-2026-12-21.md) · [How it scores](#how-it-scores-and-why-you-can-trust-it)

</div>

---

People no longer only *search* the web, they *ask* it. If ChatGPT search, Perplexity,
Claude or Google's AI Overviews can't crawl, understand or quote your site, you're
invisible to a growing share of readers, even if you rank fine on Google.

**ai-seo** checks both worlds in one run and tells you, in plain language, what to
change and where.

```text
You:     Run a quick ai-seo audit of example.com

Claude:  Search (Google, Bing)   90
         AI citations (GEO)      69
         Direct answers (AEO)    44

         Top fixes
         1. Tell AI tools who runs the site (add Organization markup)
         2. Let PerplexityBot crawl the site (robots.txt blocks it)
         3. Put the answer straight after the question on 6 of 7 articles

         Full report saved: ai-seo-report-example.com-2026-12-21.md
```

## What you get

| | What it answers | Examples of what it checks |
|---|---|---|
| **Search (SEO)** · 16 checks | Can Google and Bing crawl, index and rank it? | HTTPS and redirects, robots.txt, sitemap, canonicals, titles, descriptions, headings, social cards, mobile viewport, broken links, image alt text |
| **AI citations (GEO)** · 12 checks | Will AI search find it, understand it and quote it? | Which AI crawlers are allowed, `llms.txt`, visible authors and dates, Organization markup, specific facts worth citing, About and contact pages |
| **Direct answers (AEO)** · 8 checks | Can it win featured snippets and voice answers? | Question headings, an answer right after each question, steps as lists, comparisons as tables, FAQ sections, Article markup, short opening sentences, breadcrumbs |

Every fix in the report comes with **why** it matters, **where** it's wrong (named
pages, quoted text) and **how** to fix it, ranked by impact against effort.

**Run it inside your site's code** (Astro, Next.js, WordPress or plain HTML) and it
can apply the fixes for you, asking before it touches any file.

## Why this one

- **Both audiences in one pass.** Classic SEO tools ignore AI search. Most "GEO"
  tools skip the basics. This covers both.
- **Repeatable scores.** 36 fixed checks, each with a weight and an exact pass /
  partial / fail rule. Pages are sampled the same way every run, so a score of 72
  today and 81 next week means something real changed.
- **It never guesses.** If it couldn't see something, the check is marked *couldn't
  verify* and left out of the score. No invented problems.
- **Nothing to set up.** No Python, no Node, no API keys, no paid SEO service. It
  runs inside Claude.
- **Free and open.** MIT licensed. Read every rule, change it, add your own.

## Install (about a minute)

**Claude Code**

```bash
git clone https://github.com/viveknaskar/ai-seo-skill.git
mkdir -p ~/.claude/skills && cp -R ai-seo-skill/ai-seo ~/.claude/skills/
```

To use it in one project only, copy `ai-seo/` into that project's `.claude/skills/`
folder instead.

**Claude app (claude.ai or desktop)**

1. Download `ai-seo.zip` from the [latest release](https://github.com/viveknaskar/ai-seo-skill/releases/latest).
2. Open **Customize → Skills**, click **+**, and upload the ZIP.

Other agents that support the `SKILL.md` format can load the `ai-seo/` folder too;
they aren't tested.

## Try it

Ask in plain words:

> Run a quick ai-seo audit of example.com

> Is my site ready for AI search? https://example.com

> Do a full GEO and AEO check on example.com

It asks **Quick** (homepage plus up to 10 pages) or **Full** (up to 50) if you don't
say, then saves `ai-seo-report-<domain>-<date>.md` in the current folder and shows
the three scores and the top fixes.

Fix things, run it again: it reuses the same pages and shows how each score changed.

**Best results come from Claude Code**, where it reads each page's real HTML with
`curl`. In the Claude app it can only read page summaries, so checks that need the
HTML (titles, canonical links, structured data and so on) are marked "couldn't
verify" and the report says so.

**Cost:** an audit makes a lot of tool calls. In my tests, a Quick audit of a small
site cost about $0.30–$0.70 of Claude usage; bigger sites and Full audits cost more.

## What's in a report

```markdown
# AI SEO report: example.com
Audited 2026-12-21 · 11 pages checked · Quick audit · Fetched as raw HTML

## Scores

| Area                  | Score | What it means                     |
|-----------------------|------:|-----------------------------------|
| Search (Google, Bing) | 90    | Can it be found and ranked?       |
| AI citations (GEO)    | 69    | Will AI search quote it?          |
| Direct answers (AEO)  | 44    | Can it win snippets and voice?    |

## Fix these first

1. Answer the question each page asks · high impact · about 1 hour
   Why / Where / How …
```

Then: what's already good, what couldn't be verified, which AI crawlers are allowed,
and every check with its evidence. See the full
[example report](examples/ai-seo-report-example.com-2026-12-21.md) (an illustration
for a made-up coffee blog).

## How it scores, and why you can trust it

Each check is worth a weight; pass counts 1, partial 0.5, fail 0. The area score is
the weighted share of what could be verified.

- Checks: [`ai-seo/checks/`](ai-seo/checks/)
- Scoring formula: [`ai-seo/scoring.md`](ai-seo/scoring.md)

**It's tested against ground truth.** The repo includes an [eval harness](eval/README.md)
that audits a live site with plain scripts, runs the skill on the same site, and
compares every mechanical check. On real sites the two agreed on 95–100% of the
checks the scripts can verify, and the harness is how rule gaps get found and fixed
(see the [changelog](CHANGELOG.md)). The judgement-based checks (is this a direct
answer? is this a specific fact?) can still vary a little between runs; the rules are
written to keep that small.

**What it deliberately doesn't do:** keyword research, backlinks, rank tracking,
Lighthouse measurements, or anything that needs a paid SEO API.

**About AI crawlers:** blocking AI *search* bots (OAI-SearchBot, Claude-SearchBot,
PerplexityBot) lowers the score, because those engines then can't cite you. Blocking
*training* bots (GPTBot, ClaudeBot, Google-Extended and others) is reported but not
scored. It's a fair choice and doesn't stop you being cited.

## Contributing

Add or improve a check by editing one file in `ai-seo/checks/`. Every check uses the
same fields, and `npm run check` validates them:

```bash
npm test        # validator, scoring and eval-harness tests
npm run check   # validates the check catalogue
```

These dev checks need Node 20+. Using the skill doesn't. Found a site where the
report felt wrong? Open an issue with the URL and the check ID: that's the most
useful feedback there is.

## Made by

Vivek Naskar · [The Developer Story](https://www.youtube.com/@thedeveloperstory) on YouTube

If this helped, a ⭐ on the repo helps others find it.

MIT licensed. See [LICENSE](LICENSE).
