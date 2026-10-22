import Link from "next/link";
import {business} from "@/lib/content";
import {priceFor,type PublishedPrice} from "@/lib/price-model";
import {Photo} from "./Photo";
import {PriceLine} from "./PriceLine";
export function RoomInventory({prices}:{prices:PublishedPrice[]}){
  if(!business.roomTypes.length)return null;
  return <section className="section"><div className="shell"><span className="eyebrow">ROOMS</span><h2>Find your place.</h2><div className="room-list">{business.roomTypes.map(room=><article key={room.id}><Photo {...room.image}/><h3 style={{marginTop:24}}>{room.name}</h3><p>{room.occupancy}</p><ul>{room.facilities.map(facility=><li key={facility}>{facility}</li>)}</ul><PriceLine price={priceFor(prices,"stay",room.id)}/><Link className="text-link" href="/contact">Enquire about this room <span aria-hidden="true">↗</span></Link></article>)}</div></div></section>;
}
