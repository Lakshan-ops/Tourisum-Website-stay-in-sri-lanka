import { formatAmount, type PublishedPrice } from "@/lib/price-model";

const includes = (price: PublishedPrice) => price.inclusions.length > 0 && <p className="price-line__includes">Includes: {price.inclusions.join(", ")}.</p>;

/** Takes every rate for one item, already ordered by ratesFor: the main rate first, then named rates. */
export function PriceLine({ rates }: { rates: PublishedPrice[] }) {
  if (!rates.length) return <div className="price-line price-line--empty"><span className="eyebrow">CURRENT RATE</span><strong className="price-line__note">Contact us for current rates.</strong></div>;
  const [main] = rates;
  // A single unnamed rate keeps the large single-price tag.
  if (rates.length === 1 && !main.rateName) return <div className="price-line"><div className="price-line__head"><span className="eyebrow">CURRENT RATE</span><span className="price-line__unit">{main.chargingUnit}</span></div><p className="price-line__value"><span className="price-line__currency">{main.currency}</span><strong className="price-line__amount">{formatAmount(main.amount)}</strong></p>{includes(main)}</div>;
  return <div className="price-line"><div className="price-line__head"><span className="eyebrow">{rates.length > 1 ? "CURRENT RATES" : "CURRENT RATE"}</span></div><ul className="price-line__rates">{rates.map(rate => <li key={rate._id ?? `${rate.rateName}-${rate.amount}`} className="price-line__rate"><div className="price-line__rate-row"><span className="price-line__rate-name">{rate.rateName ?? "Standard rate"}</span><span className="price-line__rate-price"><span className="price-line__currency">{rate.currency}</span><strong className="price-line__rate-amount">{formatAmount(rate.amount)}</strong></span></div><span className="price-line__unit">{rate.chargingUnit}</span>{includes(rate)}</li>)}</ul></div>;
}
