"use client";

import { useEffect, useRef } from "react";

// The browser's IntersectionObserver and Web Animations API cover this one fade, so no animation library ships to visitors.
const keyframes: Keyframe[] = [{ opacity: 0.68, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0px)" }];

export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined" || typeof element.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      element.animate(keyframes, { duration: 620, easing: "ease-out" });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
