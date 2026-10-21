import type { Metadata } from "next";
import Link from "next/link";
import { PriceLine } from "@/components/PriceLine";
import { business, bookingLink, media } from "@/lib/content";
import { PageHero } from "@/components/PageHero";
import { getPublishedPrices, priceFor } from "@/lib/prices";
import {StayVisual} from "@/components/StayVisual";
import {RoomInventory} from "@/components/RoomInventory";

export const metadata: Metadata = { title: "The stay", description: "Learn about the Sri Lankan homestay and enquire for approved room details and current rates." };

export default async function Stay() {
  const prices = await getPublishedPrices();
  return <main id="main-content"><PageHero eyebrow="The homestay" title="A stay that brings you closer." lead="Make a Sri Lankan home your base for food, village life, and unhurried days. Ask the host for room details and the right arrangement for your visit." image={{ src: media.veranda.src, position: "center 40%" }} />
    <RoomInventory prices={prices}/><section className="section"><div className="shell story-grid"><div><span className="eyebrow">01 / YOUR PLACE TO STAY</span><h2>Settle in, then step out.</h2></div><div><p>A homestay is an opportunity to experience a place through local hospitality. Talk to your host about the room arrangements that suit your visit.</p><p>Enquire about rooms, occupancy, facilities, and meal arrangements before making your travel plans.</p></div></div></section>
    <section className="section" style={{ paddingTop: 0 }}><div className="shell stay-gallery"><StayVisual fullGallery /><aside><span className="hand">Feel at home</span><p>Bring your questions, your curiosity, and an idea of the days you would like to spend here.</p></aside></div></section>
    <section className="section section--panel section--mist"><div className="shell split-section"><div className="split-copy"><span className="eyebrow">02 / PRACTICAL DETAILS</span><h2>Plan with clarity.</h2><p>Ask your host about room types, maximum occupancy, facilities, meal options, check-in times, and house policies before you make a booking.</p><div className="detail-meta"><div><span className="eyebrow">ROOMS & OCCUPANCY</span><strong>Ask the host</strong></div><div><span className="eyebrow">MEALS & INCLUSIONS</span><strong>Ask the host</strong></div></div><PriceLine price={priceFor(prices, "stay")} /><div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 26 }}><Link href="/contact" className="button">Enquire about the stay <span aria-hidden="true">↗</span></Link><a href={bookingLink} target="_blank" rel="noopener noreferrer" className="button button--outline">Booking.com listing <span className="sr-only">(opens in a new tab)</span><span aria-hidden="true">↗</span></a></div></div><div className="facts-panel"><span className="eyebrow">STAY INFORMATION</span><h3>What to ask before booking</h3><ul className="facts-list"><li><span>Room types</span><strong>{business.roomTypes.length ? business.roomTypes.map(r => r.name).join(", ") : "Ask the host"}</strong></li><li><span>Occupancy</span><strong>Ask the host</strong></li><li><span>Facilities</span><strong>Ask the host</strong></li><li><span>Meals</span><strong>{business.mealArrangements ?? "Ask the host"}</strong></li><li><span>Check-in / check-out</span><strong>{business.checkIn && business.checkOut ? `${business.checkIn} / ${business.checkOut}` : "Ask the host"}</strong></li><li><span>Policies</span><strong>{business.policies.length ? business.policies.join("; ") : "Ask the host"}</strong></li></ul><p className="pending-note">The external listing is supplied as a reference. Its details and availability have not been independently verified here.</p></div></div></section>
  </main>;
}
