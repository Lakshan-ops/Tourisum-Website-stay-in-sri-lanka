"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { business, navigation } from "@/lib/content";
import { LiquidGlass } from "./LiquidGlass";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton=useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(()=>{const close=(event:KeyboardEvent)=>{if(event.key==="Escape" && menuOpen){setMenuOpen(false);menuButton.current?.focus();}};document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close);},[menuOpen]);

  return (
    <header className={`site-header ${pathname === "/" && !scrolled ? "site-header--transparent" : ""} ${scrolled ? "site-header--scrolled" : ""} ${menuOpen ? "site-header--open" : ""}`}>
      <LiquidGlass />
      <div className="header-inner">
        <Link href="/" className="brand">
          <Image className="brand-mark" src="/media/brand-logo.png" alt="" width={54} height={54} priority />
          <span className="brand-copy"><strong>{business.publicName ?? "stay in sri lanka"}</strong><small>HOMESTAY & LOCAL EXPERIENCES</small></span><span className="sr-only">, home page</span>
        </Link>
        <button ref={menuButton} className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen((open) => !open)}>
          <span>{menuOpen ? "Close" : "Menu"}</span><span className="menu-lines" aria-hidden="true"><i /><i /></span>
        </button>
        <nav id="main-navigation" className={`main-nav ${menuOpen ? "main-nav--open" : ""}`} aria-label="Main navigation" onClick={(event)=>{if((event.target as HTMLElement).closest("a"))setMenuOpen(false);}}>
          {navigation.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}
          <Link className="nav-enquire" href="/contact">
            <span>Enquire</span>
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 15 15 5M5 5h10v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </nav>
      </div>
    </header>
  );
}
