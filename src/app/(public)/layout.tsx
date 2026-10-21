import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <><a className="skip-link" href="#main-content">Skip to content</a><Header />{children}<Footer /></>;
}
