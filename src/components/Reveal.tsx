"use client";

import { animate, inView } from "motion";
import { useEffect, useRef } from "react";

export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return inView(ref.current, (element) => {
      animate(element, { opacity: [0.68, 1], transform: ["translateY(18px)", "translateY(0px)"] }, { duration: 0.62, ease: "easeOut" });
    }, { margin: "0px 0px -8% 0px", amount: 0.15 });
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
