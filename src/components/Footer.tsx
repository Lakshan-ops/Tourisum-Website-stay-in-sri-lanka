import Image from "next/image";
import Link from "next/link";
import { bookingLink, business, navigation } from "@/lib/content";

export function Footer() {
  return <footer className="footer">
    <div className="shell footer-main">
      <div className="footer-lead"><span className="eyebrow eyebrow--light">Stay a little longer</span><h2>A warm welcome begins with a conversation.</h2><Link className="button button--ivory" href="/contact">Plan your stay <span aria-hidden="true">↗</span></Link></div>
      <div className="footer-links"><p className="footer-title">Explore</p>{navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
      <div className="footer-links"><p className="footer-title">Elsewhere</p><a href={bookingLink} target="_blank" rel="noopener noreferrer">Booking.com listing <span className="sr-only">(opens in a new tab)</span></a><Link href="/credits">Photography & film credits</Link><p className="footer-note">Sri Lankan hospitality, traditional food, village life, and time to discover at your own pace.</p></div>
    </div>
    <div className="footer-wordmark" aria-hidden="true"><Image src="/media/brand-logo.png" alt="" width={120} height={120} /><span>{business.publicName ?? "stay in sri lanka"}</span></div>
    <div className="shell footer-bottom"><span>© {new Date().getFullYear()} Sri Lankan homestay</span><span>Made for slower days and meaningful encounters.</span></div>
  </footer>;
}
