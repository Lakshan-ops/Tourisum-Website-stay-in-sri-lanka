import { formatPrice, type PublishedPrice } from "@/lib/price-model";

export function PriceLine({ price }: { price?: PublishedPrice }) {
  return <div className="price-line"><span className="eyebrow">CURRENT RATE</span><strong>{price ? formatPrice(price) : "Contact us for current rates."}</strong>{price && price.inclusions.length > 0 && <p>Includes: {price.inclusions.join(", ")}.</p>}</div>;
}
