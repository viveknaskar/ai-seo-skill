# Scoring

Apply this exactly, every time, so the same site gets the same score. Never add
or remove points by judgement: every point comes from a check result.

## 1. Value of each check

Each check in `checks/*.md` ends with one result:

| Result | Value |
|---|---|
| pass | 1 |
| partial | 0.5 |
| fail | 0 |
| couldn't verify | excluded |
| not applicable | excluded |

**Site checks** (`Scope: site`) take the value of their single result.

**Per-page checks** (`Scope: per page`) are run on every sampled page. Their value is
the average over the pages you could verify. Pages you couldn't verify or where the
check doesn't apply are left out of the average. If no page could be verified, the
check counts as couldn't verify; if it applies to no page, it's not applicable.

Mark a result "couldn't verify" whenever you didn't see the evidence: the page
didn't load, or the check needs raw HTML (`Needs raw HTML: yes`) and you only had a
summary of the page. Never guess a pass or a fail.

## 2. Area scores

Score each area (Search, AI citations, Direct answers) separately:

```
score = round( 100 × Σ(weight × value) ÷ Σ(weight of verified checks) )
```

Couldn't-verify and not-applicable checks are in neither sum.

**Low confidence:** if more than 30% of the area's applicable weight (verified plus
couldn't verify) couldn't be verified, show the score with "(low confidence)" and
say why in the report. If nothing in an area could be verified, show "—" instead of
a number.

## 3. Worked example

Six checks in one area, where the per-page check passed on three of four pages:

```json
[
  { "id": "SEO-07", "weight": 5, "result": "pass" },
  { "id": "SEO-05", "weight": 5, "pages": ["pass", "pass", "fail", "pass"] },
  { "id": "SEO-06", "weight": 3, "result": "partial" },
  { "id": "SEO-04", "weight": 3, "result": "fail" },
  { "id": "SEO-13", "weight": 2, "result": "unverified" },
  { "id": "SEO-10", "weight": 1, "result": "na" }
]
```

- Earned: 5×1 + 5×0.75 + 3×0.5 + 3×0 = 10.25
- Verified weight: 5 + 5 + 3 + 3 = 16
- 100 × 10.25 ÷ 16 = 64.06 → Score: 64
- Couldn't verify: 2 of 18 applicable weight (11%), so normal confidence.

## 4. Ranking the fixes

Every check that is partial or failed becomes a fix. Rank them by:

```
priority = weight × (1 − value) ÷ effort      effort: low 1, medium 2, high 3
```

Highest priority first. Break ties by check id (alphabetical). Couldn't-verify checks
aren't fixes; list them in the report's "Couldn't verify" section instead.

## 5. Comparing with an earlier audit

If an earlier report for the same domain is in the folder, read its three scores and
show the change (for example `82 (+6)`). Only compare like with like: if the earlier
audit was a different depth (Quick vs Full), say so next to the change.
