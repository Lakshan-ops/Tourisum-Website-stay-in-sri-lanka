"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { media } from "@/lib/content";

const FILM = "/media/sri-lankan-food-film.mp4";

const moments = [
  { title: "Flavour", text: "A table of Sri Lankan flavours. Ask about traditional meals and the arrangements for your stay.", href: "/experiences#food", image: media.foodFilm, position: "center", caption: "Illustrative film · AI-generated, not the homestay's kitchen" },
  { title: "Stillness", text: "Space for a slower moment. Explore yoga lessons and guidance with the host.", href: "/experiences#yoga", image: media.yoga, position: "center 12%", caption: "A yoga moment on the homestay veranda" },
  { title: "Discovery", text: "A different view of everyday life. Ask about village exploration and cycling.", href: "/experiences#village", image: media.garden, position: "center 40%", caption: "A moment among the greenery" },
];

/** "Find your own kind of slow": each moment shows cinematic media; Flavour plays a short food film. */
export function ExperienceMoments() {
  const frame = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [selected, setSelected] = useState(0);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [filmFailed, setFilmFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setMotionAllowed(!reduced.matches && !connection?.saveData);
    update();
    reduced.addEventListener("change", update);
    // The film is only fetched once the section is close to the screen.
    const observer = new IntersectionObserver(([entry]) => { setVisible(entry.isIntersecting); if (entry.isIntersecting) setSeen(true); }, { rootMargin: "200px 0px" });
    if (frame.current) observer.observe(frame.current);
    return () => { observer.disconnect(); reduced.removeEventListener("change", update); };
  }, []);

  useEffect(() => {
    const element = film.current;
    if (!element) return;
    const sync = () => { if (selected === 0 && visible && !document.hidden) element.play().catch(() => setPlaying(false)); else element.pause(); };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [selected, visible, seen, motionAllowed, filmFailed]);

  const showFilm = motionAllowed && seen && !filmFailed;
  return <section className="section--panel moments-section" aria-labelledby="moments-title"><div className="shell moments-grid">
    <div className="moments-copy"><span className="eyebrow">A little closer</span><h2 id="moments-title">Find your own kind of <em>slow.</em></h2><p className="lead">A few simple ingredients for a meaningful stay.</p>
      <div className="moment-controls" role="group" aria-label="Explore a moment">{moments.map((moment, index) => <button key={moment.title} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>{moment.title}</button>)}</div>
      <p className="moment-description" aria-live="polite">{moments[selected].text}</p>
      <Link className="text-link" href={moments[selected].href}>Explore this experience <span aria-hidden="true">↗</span></Link>
    </div>
    <div className="moment-frame" ref={frame}>
      {moments.map((moment, index) => <div key={moment.title} className={`moment-layer ${index === selected ? "moment-layer--active" : ""}`} aria-hidden={index !== selected}>
        <Image src={moment.image.src} alt={moment.image.alt} fill sizes="(max-width: 860px) 100vw, 60vw" className="moment-media" style={{ objectPosition: moment.position }} />
        {index === 0 && showFilm && <video ref={film} className={`moment-film ${playing ? "moment-film--playing" : ""}`} src={FILM} muted loop playsInline preload="metadata" aria-hidden="true" onPlaying={() => setPlaying(true)} onError={() => setFilmFailed(true)} />}
      </div>)}
      <span className="moment-caption">{moments[selected].caption}</span>
    </div>
  </div></section>;
}
