import { validatePublishedPrices, type PublishedPrice } from "./price-model";
export {ratesFor} from "./price-model";

export async function getPublishedPrices(): Promise<PublishedPrice[]> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  if (!projectId || !/^[a-z0-9]+$/.test(projectId) || !/^[a-z0-9_-]+$/.test(dataset)) return [];

  const endpoint = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  endpoint.searchParams.set("perspective", "published");
  endpoint.searchParams.set("query", '*[_type == "price"]{_id,target,roomId,rateName,amount,currency,chargingUnit,inclusions,_updatedAt}');
  try {
    const response = await fetch(endpoint, { next: { revalidate: 60 } });
    if (!response.ok) return [];
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object" || !("result" in payload)) return [];
    return validatePublishedPrices(payload.result);
  } catch {
    return [];
  }
}

