import Image from "next/image";

type PhotoProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

export function Photo({ src, alt, width, height, caption, className = "", priority = false, sizes = "(max-width: 700px) 100vw, 50vw" }: PhotoProps) {
  return <figure className={`photo ${className}`}>
    <Image src={src} alt={alt} width={width} height={height} priority={priority} sizes={sizes} className="photo-image" />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
