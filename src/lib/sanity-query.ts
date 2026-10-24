/**
 * Runs a GROQ query against the public dataset, published documents only, with no token.
 * Returns undefined when the project is not configured or the request fails, so pages fall back to their defaults.
 * Next.js checks for newly published content on the next request after 60 seconds.
 */
export async function queryPublished(query: string): Promise<unknown> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  if (!projectId || !/^[a-z0-9]+$/.test(projectId) || !/^[a-z0-9_-]+$/.test(dataset)) return undefined;

  const endpoint = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  endpoint.searchParams.set("perspective", "published");
  endpoint.searchParams.set("query", query);
  try {
    const response = await fetch(endpoint, { next: { revalidate: 60 } });
    if (!response.ok) return undefined;
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object" || !("result" in payload)) return undefined;
    return payload.result;
  } catch {
    return undefined;
  }
}
