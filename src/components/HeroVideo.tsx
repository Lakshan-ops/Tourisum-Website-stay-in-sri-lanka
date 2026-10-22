"use client";

import Image from "next/image";
import {useEffect,useRef,useState} from "react";
import {media} from "@/lib/content";

const films={wide:"/media/sri-lanka-coast-1440p.mp4",narrow:"/media/sri-lanka-coast-1080p.mp4",wideQuery:"(min-width: 801px)"};

export function HeroVideo(){
  const container=useRef<HTMLDivElement>(null);
  const video=useRef<HTMLVideoElement>(null);
  const [started,setStarted]=useState(false);
  const [available,setAvailable]=useState(true);
  const [motionAllowed,setMotionAllowed]=useState(false);
  const [film,setFilm]=useState(films.narrow);
  useEffect(()=>{
    const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    // Choosing the file here, not with <source media>, keeps skipped sources from firing the error that hides the film.
    const update=()=>{setMotionAllowed(!preference.matches && !connection?.saveData);setFilm(window.matchMedia(films.wideQuery).matches?films.wide:films.narrow);setStarted(false);};
    update();preference.addEventListener("change",update);
    return()=>preference.removeEventListener("change",update);
  },[]);
  useEffect(()=>{
    if(!motionAllowed || !video.current)return;
    let onScreen=true;
    const sync=()=>{
      const element=video.current;if(!element)return;
      if(!document.hidden && onScreen)element.play().catch(()=>setStarted(false));
      else element.pause();
    };
    const observer=new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;sync();});
    if(container.current)observer.observe(container.current);
    document.addEventListener("visibilitychange",sync);sync();
    return()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync);};
  },[motionAllowed,film]);
  return <div className="hero-media" ref={container}>
    <Image src={media.hero.src} alt={media.hero.alt} fill priority sizes="100vw" className="hero-poster"/>
    {motionAllowed && available && <video ref={video} src={film} className={`hero-video ${started?"hero-video--playing":""}`} muted playsInline loop preload="metadata" onPlay={()=>setStarted(true)} onError={()=>setAvailable(false)} aria-hidden="true"/>}
    <div className="hero-shade" aria-hidden="true"/>
    <span className="hero-media-credit">Destination film: Mirissa, Sri Lanka · not the property</span>
  </div>;
}
