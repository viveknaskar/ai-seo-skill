// Polite fetching that records redirect hops. At most 2 requests at a time.
export const UA = "Mozilla/5.0 (compatible; ai-seo/1.0; +https://github.com/viveknaskar/ai-seo-skill)";

export async function get(url, { maxRedirects = 5, follow = true, method = "GET", timeoutMs = 20000 } = {}) {
  let cur = url, hops = 0;
  try {
    for (;;) {
      const res = await fetch(cur, { method, redirect: "manual", headers: { "user-agent": UA, accept: "text/html,*/*" }, signal: AbortSignal.timeout(timeoutMs) });
      const loc = res.headers.get("location");
      if (follow && res.status >= 300 && res.status < 400 && loc) {
        if (++hops > maxRedirects) return { url, finalUrl: cur, status: 0, hops, loop: true, headers: res.headers, body: "" };
        cur = new URL(loc, cur).href;
        continue;
      }
      const body = method === "HEAD" ? "" : await res.text();
      return { url, finalUrl: cur, status: res.status, hops, headers: res.headers, body };
    }
  } catch (error) {
    return { url, finalUrl: cur, status: 0, hops, error: String(error.cause?.code ?? error.message), headers: new Headers(), body: "" };
  }
}

export async function pool(items, fn, size = 2) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); }
  }));
  return out;
}
