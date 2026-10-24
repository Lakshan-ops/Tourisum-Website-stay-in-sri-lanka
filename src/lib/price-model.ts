import "./zod-config";
import { z } from "zod";

export const priceTargets = ["stay", "food", "yoga", "cycling", "ayurveda"] as const;
export const chargingUnits = ["per night", "per person", "per session", "per experience"] as const;
export const currencies = ["LKR","USD","EUR","GBP","AUD","CAD","CHF","INR","JPY","NZD","SGD"] as const;
export const priceSchema = z.object({
  _id:z.string().regex(/^[^.]+$/).optional(),
  target:z.enum(priceTargets),
  roomId:z.preprocess(value=>value===null?undefined:value,z.string().trim().min(1).optional()),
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
  return `${formatAmount(price.amount)} ${price.currency} ${price.chargingUnit}`;
}
export function priceFor(prices:PublishedPrice[],target:PublishedPrice["target"],roomId?:string){
  return prices.find(price=>price.target===target && price.roomId===roomId);
}
