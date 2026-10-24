import { validatePublishedPrices, type PublishedPrice } from "./price-model";
import { queryPublished } from "./sanity-query";
export {ratesFor} from "./price-model";

export async function getPublishedPrices(): Promise<PublishedPrice[]> {
  return validatePublishedPrices(await queryPublished('*[_type == "price"]{_id,target,roomId,rateName,amount,currency,chargingUnit,inclusions,_updatedAt}'));
}
