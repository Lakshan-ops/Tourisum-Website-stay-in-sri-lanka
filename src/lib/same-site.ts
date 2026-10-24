/**
 * Whether a request came from this site's own pages.
 *
 * Browsers mark every fetch with Sec-Fetch-Site, so that answer is used when present. Without it, the Origin host
 * must match the host the request was sent to. request.url is not enough on its own: on Netlify it holds the deploy's
 * permalink (<deploy-id>--site.netlify.app), not the domain the visitor used.
 */
export function fromThisSite(request: Request): boolean {
  const headers = request.headers;
  const fetchSite = headers.get("sec-fetch-site");
  if (fetchSite) return fetchSite === "same-origin";
  const origin = headers.get("origin");
  if (!origin) return false;
  let originHost: string;
  try { originHost = new URL(origin).host; } catch { return false; }
  const hosts = [headers.get("x-forwarded-host")?.split(",")[0]?.trim(), headers.get("host"), new URL(request.url).host];
  return hosts.some(host => host === originHost);
}
