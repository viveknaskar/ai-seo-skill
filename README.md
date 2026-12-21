# ai-seo

**An agent skill that audits a website for search engines *and* for AI answers.**

Give it a URL and it checks three things, then saves a scored Markdown report with a
ranked list of what to fix:

- **Search (SEO):** can Google and Bing crawl, index and rank the site?
- **AI citations (GEO):** will ChatGPT search, Perplexity, Claude and Google AI
  Overviews find the site, understand it and quote it?
- **Direct answers (AEO):** can it win featured snippets and voice answers?

Run it inside your site's own code and it can also apply the fixes, asking before it
changes any file.

Free and open source (MIT). Nothing to install besides Claude: no Python, no Node,
no API keys.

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

## Use it

Ask in plain words:

> Run a quick ai-seo audit of example.com

> Is my site ready for AI search? https://example.com

> Do a full GEO and AEO check on example.com

It asks **Quick** (homepage plus up to 10 pages) or **Full** (up to 50) if you don't
say. When it's done it saves `ai-seo-report-<domain>-<date>.md` in the current
folder and shows the three scores and the top fixes.

Run it again after fixing things: it reuses the same pages and shows how each score
changed.

**Best results come from Claude Code**, where it reads each page's real HTML with
`curl`. In the Claude app it can only read page summaries, so checks that need the
HTML (titles, canonical links, structured data and so on) are marked "couldn't
verify" and the report says so.

**Cost:** an audit makes a lot of tool calls. A Quick audit of a small site used
about $1.50–$3 of usage in testing; a Full audit costs more.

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
and every check with its evidence. See the [example report](examples/ai-seo-report-example.com-2026-12-21.md) for a full one.

## How it scores

36 fixed checks: 16 for Search, 12 for AI citations and 8 for Direct answers. Each
has a weight and an exact pass, partial and fail rule. Pages are sampled the same way
every time. Anything the skill couldn't see is marked "couldn't verify" and left out
of the score, never guessed. That keeps scores repeatable, so before-and-after
comparisons mean something.

- Checks: [`ai-seo/checks/`](ai-seo/checks/)
- Scoring formula: [`ai-seo/scoring.md`](ai-seo/scoring.md)

Some things it deliberately doesn't do: keyword research, backlinks, rank tracking,
Lighthouse measurements, or anything that needs a paid SEO API.

**About AI crawlers:** blocking AI *search* bots (OAI-SearchBot, Claude-SearchBot,
PerplexityBot) lowers the score, because those engines then can't cite you. Blocking
*training* bots (GPTBot, ClaudeBot, Google-Extended and others) is reported but not
scored. It's a fair choice and doesn't stop you being cited.

## Contributing

Add or improve a check by editing one file in `ai-seo/checks/`. Every check uses the
same fields, and `npm run check` validates them:

```bash
npm test        # validator and scoring tests
npm run check   # validates the check catalogue
```

These dev checks need Node 20+. Using the skill doesn't.

## Made by

Vivek Naskar · [The Developer Story](https://www.youtube.com/@thedeveloperstory) on YouTube

MIT licensed. See [LICENSE](LICENSE).
