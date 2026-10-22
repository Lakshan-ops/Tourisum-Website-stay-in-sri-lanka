import Image from "next/image";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  lead: string;
  image?: { src: string; position?: string };
  children?: React.ReactNode;
};

export function PageHero({ eyebrow, title, lead, image, children }: PageHeroProps) {
  return <header className={`page-hero ${image ? "page-hero--image" : "page-hero--plain"}`}>
    {image && <><Image src={image.src} alt="" fill priority sizes="100vw" className="page-hero-image" style={{ objectPosition: image.position ?? "center" }} /><div className="page-hero-shade" /></>}
    <div className="shell"><span className={`eyebrow ${image ? "eyebrow--light" : ""}`}>{eyebrow}</span><h1>{title}</h1><p className="lead">{lead}</p>{children}</div>
  </header>;
}
