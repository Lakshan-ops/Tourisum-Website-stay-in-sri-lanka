"use client";

import Image from "next/image";
import {useEffect,useRef,useState} from "react";

type GalleryImage={src:string;alt:string;width:number;height:number};
export function Gallery({images}:{images:GalleryImage[]}){
  const [active,setActive]=useState<number|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{if(active!==null)dialog.current?.showModal();else dialog.current?.close();},[active]);
  if(!images.length)return null;
  const move=(direction:number)=>setActive(value=>value===null?0:(value+direction+images.length)%images.length);
  return <><div className="gallery-grid">{images.map((image,index)=><button type="button" key={image.src} onClick={()=>setActive(index)} aria-label={`View photograph ${index+1}: ${image.alt}`}><Image {...image} sizes="(max-width:700px) 100vw, 50vw"/><span>View photograph <i aria-hidden="true">↗</i></span></button>)}</div><dialog className="gallery-dialog" ref={dialog} onCancel={()=>setActive(null)} onClose={()=>setActive(null)} onKeyDown={event=>{if(event.key==="ArrowRight")move(1);if(event.key==="ArrowLeft")move(-1);}} aria-label="Accommodation photographs"><button type="button" className="gallery-close" onClick={()=>setActive(null)} autoFocus>Close ×</button>{active!==null&&<><Image {...images[active]} sizes="90vw"/><p>{images[active].alt}</p><div className="gallery-actions"><button type="button" onClick={()=>move(-1)}>← Previous</button><span>{active+1} / {images.length}</span><button type="button" onClick={()=>move(1)}>Next →</button></div></>}</dialog></>;
}
