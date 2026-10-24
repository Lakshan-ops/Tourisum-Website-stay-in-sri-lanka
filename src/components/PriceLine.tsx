import { formatAmount, type PublishedPrice } from "@/lib/price-model";

export function PriceLine({ price }: { price?: PublishedPrice }) {
  if(!price) return <div className="price-line price-line--empty"><span className="eyebrow">CURRENT RATE</span><strong className="price-line__note">Contact us for current rates.</strong></div>;
  return <div className="price-line"><div className="price-line__head"><span className="eyebrow">CURRENT RATE</span><span className="price-line__unit">{price.chargingUnit}</span></div><p className="price-line__value"><span className="price-line__currency">{price.currency}</span><strong className="price-line__amount">{formatAmount(price.amount)}</strong></p>{price.inclusions.length > 0 && <p className="price-line__includes">Includes: {price.inclusions.join(", ")}.</p>}</div>;
}
