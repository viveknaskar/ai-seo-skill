// Repo-only reference implementation of ai-seo/scoring.md (not shipped in the skill).
// The skill follows scoring.md; these functions exist so tests can prove the
// formula and the worked example agree.

const VALUE = { pass: 1, partial: 0.5, fail: 0 };
const EFFORT = { low: 1, medium: 2, high: 3 };

/** 0–1 for a verified check, or null when it couldn't be verified or doesn't apply. */
export function checkValue(check) {
  if (check.pages) {
    const vals = check.pages.filter((r) => r in VALUE).map((r) => VALUE[r]);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  }
  return check.result in VALUE ? VALUE[check.result] : null;
}

function isNotApplicable(check) {
  return check.pages ? check.pages.every((r) => r === "na") : check.result === "na";
}

/** { score: 0–100 or null, unverifiedWeight, lowConfidence } for one area. */
export function areaScore(checks) {
  let earned = 0;
  let verified = 0;
  let unverified = 0;
  for (const c of checks) {
    if (isNotApplicable(c)) continue;
    const v = checkValue(c);
    if (v === null) unverified += c.weight;
    else {
      earned += c.weight * v;
      verified += c.weight;
    }
  }
  const applicable = verified + unverified;
  return {
    score: verified ? Math.round((100 * earned) / verified) : null,
    unverifiedWeight: unverified,
    lowConfidence: applicable === 0 ? false : unverified / applicable > 0.3,
  };
}

/** Failed or partial checks, highest priority first: weight × (1 − value) ÷ effort. */
export function rankFixes(checks) {
  return checks
    .map((c) => ({ ...c, value: checkValue(c) }))
    .filter((c) => c.value !== null && c.value < 1)
    .map((c) => ({ ...c, priority: (c.weight * (1 - c.value)) / EFFORT[c.effort] }))
    .sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));
}
