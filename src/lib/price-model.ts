import "./zod-config";
import { z } from "zod";

export const priceTargets = ["stay", "food", "yoga", "cycling", "ayurveda"] as const;
export const chargingUnits = ["per night", "per person", "per person per night", "per session", "per experience"] as const;
// "Whole room", "One person" or "Child (under 12)": short enough to sit beside the amount in the price tag.
export const RATE_NAME_MAX = 40;
export const currencies = ["LKR","USD","EUR","GBP","AUD","CAD","CHF","INR","JPY","NZD","SGD"] as const;
export const priceSchema = z.object({
  _id:z.string().regex(/^[^.]+$/).optional(),
  target:z.enum(priceTargets),
  roomId:z.preprocess(value=>value===null?undefined:value,z.string().trim().min(1).optional()),
  rateName:z.preprocess(value=>value===null || (typeof value==="string" && !value.trim())?undefined:value,z.string().trim().max(RATE_NAME_MAX).optional()),
  amount:z.number().finite().positive().max(1_000_000_000),
  currency:z.enum(currencies),
  chargingUnit:z.enum(chargingUnits),
  inclusions:z.preprocess(value=>value===null?undefined:value,z.array(z.string().trim().min(1)).max(12).default([])),
  _updatedAt:z.string().optional(),
});
export type PublishedPrice=z.infer<typeof priceSchema>;
export function validatePublishedPrices(value:unknown):PublishedPrice[]{
  if(!Array.isArray(value))return [];
  return value.flatMap(item=>{const parsed=priceSchema.safeParse(item);return parsed.success?[parsed.data]:[];});
}
export function formatAmount(amount:number):string{
  return new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(amount);
}
export function formatPrice(price:PublishedPrice):string{
  return `${price.rateName ? `${price.rateName}: ` : ""}${formatAmount(price.amount)} ${price.currency} ${price.chargingUnit}`;
}
/** Every published rate for an item: the main (unnamed) rate first, then named rates from highest to lowest amount. */
export function ratesFor(prices:PublishedPrice[],target:PublishedPrice["target"],roomId?:string){
  return prices.filter(price=>price.target===target && price.roomId===roomId).sort((a,b)=>Number(Boolean(a.rateName))-Number(Boolean(b.rateName)) || b.amount-a.amount || (a.rateName ?? "").localeCompare(b.rateName ?? ""));
}
