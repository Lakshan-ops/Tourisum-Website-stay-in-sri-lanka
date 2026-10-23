"use client";

import { useEffect, useId, useRef, useState } from "react";

const MAX_SHIFT = 18;

/** Displacement map for a rounded rectangle: near the rim, each pixel samples from further inside, like the edge of a thick lens. */
function lensMap(width: number, height: number, cornerRadius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(width, height);
  const radius = Math.min(cornerRadius, width / 2, height / 2), band = Math.min(radius, 24);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const px = x + .5, py = y + .5;
    const vx = px - Math.min(Math.max(px, radius), width - radius), vy = py - Math.min(Math.max(py, radius), height - radius);
    const length = Math.hypot(vx, vy) || 1, inset = radius - length;
    let dx = 0, dy = 0;
    if (inset < band) { const t = 1 - Math.max(inset, 0) / band, shift = MAX_SHIFT * t * t; dx = -vx / length * shift; dy = -vy / length * shift; }
    const i = (y * width + x) * 4;
    image.data[i] = 128 + dx / (2 * MAX_SHIFT) * 255; image.data[i + 1] = 128 + dy / (2 * MAX_SHIFT) * 255; image.data[i + 2] = 128; image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** Glass layers for a rounded parent (pill or card): frosted blur, edge refraction (Chromium only), then highlights. */
export function LiquidGlass() {
  const root = useRef<HTMLSpanElement>(null);
  const filterId = `liquid-glass-${useId().replace(/[^\w-]/g, "")}`;
  const [lens, setLens] = useState<{ href: string; width: number; height: number } | null>(null);
  useEffect(() => {
    // Only Chromium renders SVG filters in backdrop-filter; elsewhere the frosted layer stands alone.
    if (!root.current || !("userAgentData" in navigator) || window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
    const element = root.current;
    const observer = new ResizeObserver(() => {
      const width = Math.round(element.offsetWidth), height = Math.round(element.offsetHeight);
      const href = width && height ? lensMap(width, height, parseFloat(getComputedStyle(element).borderTopLeftRadius) || height / 2) : null;
      setLens(href ? { href, width, height } : null);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <span className="glass" ref={root} aria-hidden="true">
    <span className="glass-blur" />
    {lens && <><svg className="glass-defs" focusable="false"><filter id={filterId} x="0" y="0" width={lens.width} height={lens.height} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feImage href={lens.href} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="map" /><feDisplacementMap in="SourceGraphic" in2="map" scale={MAX_SHIFT * 2} xChannelSelector="R" yChannelSelector="G" /></filter></svg><span className="glass-lens" style={{ backdropFilter: `url(#${filterId})` }} /></>}
    <span className="glass-shine" />
  </span>;
}
