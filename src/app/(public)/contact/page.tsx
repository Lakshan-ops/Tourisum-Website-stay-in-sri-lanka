import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { bookingLink, business } from "@/lib/content";
import { PageHero } from "@/components/PageHero";
import { contactDeliveryReady } from "@/lib/contact";

export const metadata: Metadata = { title: "Contact & location", description: "Enquire about a Sri Lankan homestay, local experiences, and directions." };

export default function Contact() {
  const formReady = contactDeliveryReady();
  return <main id="main-content"><PageHero eyebrow="Let's talk" title="Start with a hello." lead="Tell the host about your plans, your travel dates, and what you would love to experience." image={{ src: "/media/client/veranda-garden.webp" }} />
    <section className="section"><div className="shell contact-grid"><div><span className="eyebrow">GET IN TOUCH</span><h2>Your journey starts with a conversation.</h2><p>Have dates in mind, or simply exploring? Open the supplied external listing for the options available there.</p><a className="contact-method contact-method--link" href={bookingLink} target="_blank" rel="noopener noreferrer"><span>EXTERNAL LISTING</span><strong>Open Booking.com listing ↗ <span className="sr-only">(opens in a new tab)</span></strong></a>{business.email && <a className="contact-method contact-method--link" href={`mailto:${business.email}`}><span>EMAIL</span><strong>{business.email}</strong></a>}{business.phone && <a className="contact-method contact-method--link" href={`tel:${business.phone}`}><span>PHONE</span><strong>{business.phone}</strong></a>}{business.whatsappUrl && <a className="contact-method contact-method--link" href={business.whatsappUrl}><span>WHATSAPP</span><strong>Message the host ↗</strong></a>}{business.mapUrl && <a className="contact-method contact-method--link" href={business.mapUrl} target="_blank" rel="noopener noreferrer"><span>LOCATION</span><strong>{business.address ?? "Open map"} ↗</strong></a>}{!business.mapUrl && <div className="contact-method"><span>LOCATION</span><strong>Ask the host for directions</strong><p>Request the exact address and arrival directions before travelling.</p></div>}</div><div className="form-card"><span className="eyebrow">ENQUIRE ABOUT YOUR STAY</span><h3>{formReady ? "Send a note" : "Plan through the listing"}</h3>{formReady ? <ContactForm /> : <><p>Have your proposed dates, guest count, and questions ready. Open the supplied Booking.com listing to see the options available there.</p><a className="button" href={bookingLink} target="_blank" rel="noopener noreferrer">Open external listing <span aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span></a></>}</div></div></section>
  </main>;
}
