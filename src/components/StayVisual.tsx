import Link from "next/link";
import {business,contentPreview,media} from "@/lib/content";
import {Gallery} from "./Gallery";
import {Photo} from "./Photo";

export function StayVisual({fullGallery=false}:{fullGallery?:boolean}){
  if(business.gallery.length)return fullGallery?<Gallery images={business.gallery}/>:<Photo {...media.bedroom} caption="A room at the homestay"/>;
  return <div className="stay-photo-placeholder"><div className="stay-photo-placeholder-inner"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M12 45c8-22 22-26 40-27-2 20-13 33-33 31M18 47l23-20"/><path d="M22 47c4-9 10-12 16-14M28 39l-1-11M34 34l11 2"/></svg><strong>{contentPreview?"Property photography":"A stay to make your own."}</strong>{contentPreview?<span>Private preview placeholder · approved homestay photos needed.</span>:<Link href="/contact" className="text-link" style={{marginTop:24}}>Talk to the host <span aria-hidden="true">↗</span></Link>}</div></div>;
}
