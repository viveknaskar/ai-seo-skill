# Eval harness

Repo-only tooling (not shipped in the skill ZIP) that measures whether the skill's reports are
right and repeatable.

It has two halves:

- **Ground truth (free).** `truth.mjs` re-implements the mechanical checks in plain Node: it
  builds the same page sample as `SKILL.md`, fetches the pages and computes results. It covers 20
  of the 36 checks: SEO-01 to 09, 11 to 14, GEO-01 to 05 (not 06) and 11, and AEO-06. The
  judgement checks (authors, facts, question headings and so on) have no ground truth yet.
- **Model runs (costs money).** `run.mjs` launches the real skill with `claude -p`, saves the
  report, and compares it with the ground truth for the same site, fetched at the same time.

```bash
npm test                                   # unit tests for the harness (offline, free)
node eval/truth.mjs https://example.com    # ground truth only (free)

# Real runs. Each run has a hard cost cap, and --max-total stops the whole eval.
node eval/run.mjs https://example.com https://ma.tt --runs 2 --budget 1.5 --max-total 6 --model sonnet

# Compare existing reports with a truth file
node eval/compare.mjs eval/results/<run>/<site>/truth.json eval/results/<run>/<site>/run-*.md
```

Results go to `eval/results/` (ignored by git unless you commit them on purpose): `truth.json`,
`run-N.md` (the report), `run-N.json` (cost, time, turns) and `comparison.json`.

## What the numbers mean

- **Agreement** is the share of covered checks where the report's result (pass, partial, fail, n/a)
  equals the script's. A disagreement is either a script bug, a model mistake or an ambiguous
  rule; read the evidence before deciding which.
- **Spread** is the largest minus smallest reported area score across repeat runs of one site.
  Use `--runs 2` or more to get it.
- **Covered-check scores** recompute the model's area scores over only the covered checks, so
  they compare with the script's scores like for like.

## Limits

- Live sites change. Truth is computed at the same time as each run, so they agree with each
  other, but results from different days aren't comparable. Frozen snapshots are the next step.
- Heuristics: GEO-03 (text present in the raw HTML) and AEO-06 (visible breadcrumb) use simple
  rules. SEO-09 counts every heading on the page, including related-article cards.
- Headless runs use `--permission-mode dontAsk` with Bash, Read, Write, Edit, Glob and Grep
  allowed, in a throwaway folder, with only project settings loaded.
