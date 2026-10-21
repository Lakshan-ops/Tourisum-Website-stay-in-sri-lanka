"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

const Scene = dynamic(() => import("./Scene3D"), { ssr: false });
const moments = [
  { title: "Flavour", text: "A table of Sri Lankan flavours. Ask about traditional meals and the arrangements for your stay.", href: "/experiences#food" },
  { title: "Stillness", text: "Space for a slower moment. Explore yoga lessons and guidance with the host.", href: "/experiences#yoga" },
  { title: "Discovery", text: "A different view of everyday life. Ask about village exploration and cycling.", href: "/experiences#village" },
];

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function SculptureFallback() {
  return <div className="scene-fallback" aria-hidden="true"><svg viewBox="0 0 600 600" fill="none"><defs><radialGradient id="clay"><stop stopColor="#ce9571"/><stop offset="1" stopColor="#945337"/></radialGradient></defs><ellipse cx="300" cy="515" rx="171" ry="36" fill="#385e42" opacity=".25"/><ellipse cx="300" cy="500" rx="164" ry="32" fill="#b5b58c"/><g stroke="#7d825b" opacity=".65">{[0,1,2,3,4,5,6,7].map(i=><ellipse key={i} cx="300" cy="500" rx={65+i*13} ry={12+i*2.5}/>)}</g><path d="M303 355C305 255 250 163 206 107M304 361C337 250 380 157 424 120M300 359C283 259 309 157 317 75" stroke="#3d6541" strokeWidth="7"/><g fill="#486c42"><ellipse cx="230" cy="166" rx="25" ry="76" transform="rotate(-39 230 166)"/><ellipse cx="264" cy="244" rx="32" ry="83" transform="rotate(-36 264 244)"/><ellipse cx="309" cy="156" rx="27" ry="85" transform="rotate(7 309 156)"/><ellipse cx="370" cy="226" rx="29" ry="88" transform="rotate(35 370 226)"/><ellipse cx="409" cy="151" rx="24" ry="65" transform="rotate(36 409 151)"/></g><path d="M237 344C238 379 202 392 205 439C208 493 258 510 304 508C356 506 392 482 393 437C395 391 357 377 359 344Z" fill="url(#clay)"/><ellipse cx="298" cy="344" rx="62" ry="17" fill="#83503a"/><ellipse cx="298" cy="342" rx="52" ry="11" fill="#4c3c2d"/><path d="M215 443C246 466 351 469 384 442M217 456C256 480 346 481 381 455" stroke="#dda77e" strokeWidth="2" opacity=".5"/></svg></div>;
}

export function ExperienceSculpture() {
  const frame = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const [visible, setVisible] = useState(false);
  const [supported, setSupported] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const checkSupport = () => {
      if (reduced.matches || connection?.saveData) { setSupported(false); return; }
      try { const canvas = document.createElement("canvas"); const context = canvas.getContext("webgl2") || canvas.getContext("webgl"); setSupported(Boolean(context)); context?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { setSupported(false); }
    };
    checkSupport();
    reduced.addEventListener("change", checkSupport);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (frame.current) observer.observe(frame.current);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); reduced.removeEventListener("change", checkSupport); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);
  return <section className="section--panel sculpture-section" aria-labelledby="sculpture-title"><div className="shell sculpture-grid"><div className="sculpture-copy"><span className="eyebrow">A little closer</span><h2 id="sculpture-title">Find your own kind of <em>slow.</em></h2><p className="lead">A few simple ingredients for a meaningful stay.</p><div className="moment-controls" role="group" aria-label="Explore a moment">{moments.map((moment,index)=><button key={moment.title} type="button" aria-pressed={selected===index} onClick={()=>setSelected(index)}>{moment.title}</button>)}</div><p className="moment-description" aria-live="polite">{moments[selected].text}</p><Link className="text-link" href={moments[selected].href}>Explore this experience <span aria-hidden="true">↗</span></Link></div><div className="scene-frame" ref={frame}><SculptureFallback />{supported && visible && tabVisible && <SceneBoundary><Scene variant={selected}/></SceneBoundary>}<span className="scene-caption">An artistic study in leaves, clay & light</span></div></div></section>;
}
