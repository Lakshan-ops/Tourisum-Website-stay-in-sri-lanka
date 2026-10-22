import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({src:"./fonts/bricolage-grotesque.woff2",weight:"600",display:"swap",variable:"--font-display",adjustFontFallback:"Arial"});
const body = localFont({src:"./fonts/manrope.woff2",weight:"400 600",display:"swap",variable:"--font-body",adjustFontFallback:"Arial"});
const mono = localFont({src:"./fonts/space-mono.woff2",weight:"400",display:"swap",variable:"--font-mono",preload:false});
const handwriting = localFont({src:"./fonts/caveat.woff2",weight:"500",display:"swap",variable:"--font-hand",preload:false});

export const metadata: Metadata = {
  title: { default: "Stay in Sri Lanka | Homestay & Local Experiences", template: "%s | Stay in Sri Lanka" },
  description: "Explore a Sri Lankan homestay, traditional food, yoga, village life and places to visit. Enquire with the host to plan your stay.",
  robots: process.env.NEXT_PUBLIC_SITE_APPROVED === "true" ? {index:true,follow:true} : {index:false,follow:false},
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} ${mono.variable} ${handwriting.variable}`}>
    {/* Browser extensions can add body attributes before React hydrates. */}
    <body suppressHydrationWarning>{children}</body>
  </html>;
}
