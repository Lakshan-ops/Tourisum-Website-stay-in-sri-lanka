import Image from "next/image";
import Link from "next/link";
import { HeroVideo } from "@/components/HeroVideo";
import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { ExperienceSculpture } from "@/components/ExperienceSculpture";
import { Marquee } from "@/components/Marquee";
import { media } from "@/lib/content";
import {StayVisual} from "@/components/StayVisual";

const experienceCards = [
  { href: "/experiences#food", title: "Traditional food", note: "Colour, spice, and eating together", image: media.food },
  { href: "/experiences#yoga", title: "Yoga & mindful time", note: "Make space to slow down", image: media.yoga },
  { href: "/experiences#village", title: "Village life & cycling", note: "Follow the slower roads", image: media.garden },
];

const pillars = [
  { label: "Shared food", icon: <path d="M3 11h18a9 9 0 0 1-18 0Zm4-4c0-1.5 1-1.5 1-3m4 3c0-1.5 1-1.5 1-3m4 3c0-1.5 1-1.5 1-3" /> },
  { label: "Everyday village life", icon: <path d="M3 21h18M5 21V10l7-6 7 6v11M10 21v-6h4v6" /> },
  { label: "Time to slow down", icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> },
];

function SpinBadge() {
  return <div className="spin-badge" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="badge-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs><text><textPath href="#badge-circle">stay a little • discover a lot • </textPath></text></svg><Image src="/media/brand-logo.png" alt="" width={56} height={56} /></div>;
}

export default function Home() {
  return <main id="main-content">
    <section className="home-hero" aria-labelledby="home-title"><HeroVideo /><div className="shell hero-content"><div><h1 id="home-title"><span className="rise rise-2">Stay a little.</span><span className="hero-accent rise rise-3">Discover a lot.</span></h1><span className="hand hand--light rise rise-4">A little closer to local life.</span></div><div className="hero-card rise rise-4"><p>Experience Sri Lankan food, yoga, and everyday village life through a stay with local hosts.</p><div className="hero-actions"><Link className="button" href="/contact">Enquire about your stay <span aria-hidden="true">↗</span></Link><Link className="button button--ghost" href="/experiences">Explore the experiences <span aria-hidden="true">→</span></Link></div></div></div><a className="hero-scroll" href="#invitation"><i aria-hidden="true" />Scroll to explore</a></section>

    <Marquee />

    <section className="section" id="invitation"><div className="shell intro-grid"><Reveal className="intro-copy"><span className="eyebrow">01 / An invitation</span><h2>Feel the rhythm of <em>a place.</em></h2><p className="lead">A homestay opens a quieter way to experience Sri Lanka: shared food, everyday village life, and time to slow down.</p><ul className="pillars">{pillars.map((pillar) => <li key={pillar.label}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{pillar.icon}</svg>{pillar.label}</li>)}</ul><p>These pages introduce what you can ask about before your visit. Your host can confirm the stay, activity arrangements, and current rates when you get in touch.</p><Link className="text-link" href="/stay">Discover the stay <span aria-hidden="true">↗</span></Link></Reveal><div className="intro-visual"><Photo {...media.veranda} className="photo--arch" caption="A welcome from the homestay veranda" /><Photo {...media.garden} className="intro-inset" sizes="(max-width: 700px) 45vw, 240px" /><SpinBadge /><span className="hand">Take your time here</span></div></div></section>

    <section className="section section--panel stay-feature"><div className="shell stay-feature-grid"><Reveal className="stay-feature-copy"><span className="eyebrow">02 / The stay</span><h2>A place to arrive, and <em>feel at ease.</em></h2><p className="lead">Stay in a Sri Lankan home and use it as a starting point for local experiences.</p><p>Start with a conversation about the stay you have in mind. Ask your host about rooms, meal arrangements, and the experiences you would like to try.</p><Link className="button" href="/stay">Explore the accommodation <span aria-hidden="true">↗</span></Link></Reveal><div className="stay-feature-visual"><StayVisual /><div className="float-note"><span className="eyebrow">Before you book</span><strong>Ask about rooms, meals &amp; current rates</strong></div></div></div></section>

    <section className="section"><div className="shell"><Reveal className="section-head"><div><span className="eyebrow">03 / Everyday experiences</span><h2>Good days are made of <em>small moments.</em></h2></div><p className="lead">Discover flavour, movement, and local life at a gentler pace.</p></Reveal><div className="exp-cards">{experienceCards.map((card, index) => <Link className="exp-card" href={card.href} key={card.href}><Image src={card.image.src} alt={card.image.alt} fill sizes="(max-width: 800px) 100vw, 33vw" /><span className="exp-card-num">0{index + 1}</span><span className="exp-card-body"><span><strong>{card.title}</strong><small>{card.note}</small></span><i className="exp-card-arrow" aria-hidden="true">↗</i></span></Link>)}</div></div></section>

    <ExperienceSculpture />

    <section className="section section--panel ayurveda-band"><div className="shell ayurveda-grid"><Reveal><span className="eyebrow eyebrow--light">04 / A separate partner</span><h2>A thoughtful introduction to <em>Ayurveda.</em></h2><p className="lead">If you are interested in Ayurveda, the host can refer you to an affiliated centre in the Bentara area.</p><p>Treatments are provided by the separate centre, not at the accommodation. Ask the host about the partner, appointments, and available services before making plans.</p><Link className="text-link" href="/experiences#ayurveda">How the referral works <span aria-hidden="true">↗</span></Link></Reveal><Photo {...media.pottery} className="photo--arch" caption="Traditional Sri Lankan pottery · visual study" /></div></section>

    <section className="section"><div className="shell area-preview"><Reveal><span className="eyebrow">05 / Beyond the doorstep</span><h2>There is more to <em>wander into.</em></h2><p className="lead">Coastal views, cultural places, and the everyday texture of Sri Lanka offer many ways to spend a day.</p><p>Explore places in the wider region, then ask your host which visits make sense from the confirmed property location.</p><Link className="text-link" href="/explore">Explore the area <span aria-hidden="true">↗</span></Link></Reveal><div className="area-collage"><Photo {...media.coast} caption="Bentota coastal photograph · not a property view" /><Photo {...media.bodhiya} caption="Kalutara Bodhiya" sizes="(max-width: 700px) 50vw, 25vw" /><Photo {...media.palms} caption="Coconut palms" sizes="(max-width: 700px) 50vw, 25vw" /></div></div></section>

    <section className="closing-note"><div className="shell"><div className="closing-card"><Image src={media.palms.src} alt="" fill sizes="(max-width: 1400px) 100vw, 1380px" className="closing-image" /><div className="closing-content"><span className="hand hand--light">Your journey starts here</span><h2>Come curious. Leave with a story of your own.</h2><p>Tell the host when you hope to visit and what you would like to experience.</p><Link className="button button--ivory" href="/contact">Enquire about your stay <span aria-hidden="true">↗</span></Link></div></div></div></section>
  </main>;
}
