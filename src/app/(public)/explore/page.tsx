import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { PageHero } from "@/components/PageHero";
import { media } from "@/lib/content";

export const metadata: Metadata = { title: "Explore the area", description: "Discover places in Sri Lanka's western and southwestern region and ask the host for travel guidance." };

export default function Explore() {
  return <main id="main-content"><PageHero eyebrow="Places & possibilities" title="Go a little further." lead="Discover coastal and cultural places in the wider region. The host can help you judge what is practical once your stay location is confirmed." image={{ src: media.coast.src }} />
    <section className="section"><div className="shell story-grid"><div><span className="eyebrow">A SENSE OF PLACE</span><h2>Let curiosity lead.</h2></div><div><p>The exact property address and nearest beach are still to be confirmed. The places below are destination ideas rather than a map of what is next door.</p><p>Ask the host for travel routes, timings, transport options, and local suggestions before you set out.</p></div></div></section>
    <section className="section" style={{ paddingTop: 0 }}><div className="shell area-grid"><article className="area-card"><Photo {...media.coast} caption="Bentota coast · destination photograph" /><div className="area-card-body"><span className="eyebrow">01 / COAST</span><h3>Bentota coastline</h3><p>Coastal scenery in the Bentota area is one of the region&apos;s familiar attractions. Confirm the most suitable beach and travel plan from the property with the host.</p></div></article><article className="area-card"><Photo {...media.bodhiya} caption="Kalutara Bodhiya · destination photograph" /><div className="area-card-body"><span className="eyebrow">02 / CULTURE</span><h3>Kalutara Bodhiya</h3><p>A cultural and religious place in Kalutara. Plan a respectful visit and ask the host about transport from the confirmed property location.</p></div></article><article className="area-card"><Photo {...media.cycling} caption="Sri Lankan cycling scene · illustrative" /><div className="area-card-body"><span className="eyebrow">03 / LOCAL LIFE</span><h3>Village paths</h3><p>Local exploration may be arranged as part of your stay. Routes, guides, bicycles, and costs need to be agreed with the host.</p></div></article></div></section>
    <section className="section section--panel section--mist"><div className="shell story-grid"><div><span className="eyebrow">COMING FROM COLOMBO</span><h2>Plan the journey together.</h2></div><div><p>The property address is needed before accurate directions, route options, distances, or travel times can be published. Please contact the host for the right arrival advice.</p><Link className="button" href="/contact">Ask for directions <span aria-hidden="true">↗</span></Link></div></div></section>
  </main>;
}
