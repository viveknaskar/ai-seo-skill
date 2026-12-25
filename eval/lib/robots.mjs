// robots.txt parsing and matching (longest matching rule wins; Allow wins ties).
export function parseRobots(text) {
  const groups = [], sitemaps = [];
  let cur = null, lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) { continue; }
    const key = m[1].toLowerCase(), val = m[2].trim();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else if (key === "sitemap") { sitemaps.push(val); }
    else if ((key === "allow" || key === "disallow") && cur) {
      cur.rules.push({ allow: key === "allow", path: val });
      lastWasAgent = false;
    } else lastWasAgent = false;
  }
  return { groups, sitemaps };
}

function toRegex(p) {
  const esc = p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp("^" + (esc.endsWith("\\$") ? esc.slice(0, -2) + "$" : esc));
}

/** Is `path` (with query) crawlable for `agent`? Uses the group naming the bot, else `*`. */
export function allowed(robots, agent, path) {
  const a = agent.toLowerCase();
  let rules = robots.groups.filter((g) => g.agents.includes(a)).flatMap((g) => g.rules);
  if (!robots.groups.some((g) => g.agents.includes(a))) rules = robots.groups.filter((g) => g.agents.includes("*")).flatMap((g) => g.rules);
  let best = null;
  for (const r of rules) {
    if (r.path === "") continue; // empty Disallow allows everything; empty Allow is a no-op
    if (!toRegex(r.path).test(path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return best ? best.allow : true;
}
