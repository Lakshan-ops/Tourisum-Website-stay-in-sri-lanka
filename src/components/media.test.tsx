// @vitest-environment jsdom
import {createElement, type ImgHTMLAttributes} from "react";
import {act,cleanup,fireEvent,render,screen,waitFor} from "@testing-library/react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {HeroVideo} from "./HeroVideo";
import {ExperienceMoments} from "./ExperienceMoments";

vi.mock("next/image",()=>({default:({fill,priority,...props}:ImgHTMLAttributes<HTMLImageElement>&{fill?:boolean;priority?:boolean})=>createElement("img",props)}));
vi.mock("next/link",()=>({default:({children,...props}:React.AnchorHTMLAttributes<HTMLAnchorElement>)=>createElement("a",props,children)}));

let reduced=false;
let wide=false;
let preferenceChange:()=>void;
let intersections:Array<(entries:IntersectionObserverEntry[])=>void>;
let play:ReturnType<typeof vi.fn<() => Promise<void>>>;

beforeEach(()=>{
  reduced=false;wide=false;intersections=[];
  vi.stubGlobal("matchMedia",(query:string)=>({get matches(){return query.includes("min-width")?wide:reduced;},addEventListener:(_event:string,callback:()=>void)=>{preferenceChange=callback;},removeEventListener:vi.fn()}));
  vi.stubGlobal("IntersectionObserver",class{constructor(callback:(entries:IntersectionObserverEntry[])=>void){intersections.push(callback);}observe(){}disconnect(){}});
  Object.defineProperty(navigator,"connection",{configurable:true,value:{saveData:false}});
  play=vi.fn(function(this:HTMLMediaElement){this.dispatchEvent(new Event("play"));return Promise.resolve();});
  vi.spyOn(HTMLMediaElement.prototype,"play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype,"pause").mockImplementation(function(this:HTMLMediaElement){this.dispatchEvent(new Event("pause"));});
});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
function intersect(visible:boolean){act(()=>intersections.forEach(callback=>callback([{isIntersecting:visible} as IntersectionObserverEntry])));}

describe("background video fallbacks",()=>{
  it("plays the 1080p film on narrow screens and the 1440p film on wide ones",()=>{
    const narrow=render(<HeroVideo/>).container.querySelector("video");
    expect(narrow?.getAttribute("src")).toBe("/media/sri-lanka-coast-1080p.mp4");
    cleanup();wide=true;
    expect(render(<HeroVideo/>).container.querySelector("video")?.getAttribute("src")).toBe("/media/sri-lanka-coast-1440p.mp4");
  });
  it("uses a single file, so no skipped source can hide the film",()=>{
    const {container}=render(<HeroVideo/>);
    expect(container.querySelectorAll("video source")).toHaveLength(0);
    expect(container.querySelector("video")).not.toBeNull();
  });
  it("uses the poster without requesting video when reduced motion is preferred",()=>{
    reduced=true;const {container}=render(<HeroVideo/>);
    expect(container.querySelector("video")).toBeNull();expect(screen.getByRole("img")).toBeTruthy();expect(play).not.toHaveBeenCalled();
  });
  it("uses the poster for a data-saving connection",()=>{
    Object.defineProperty(navigator,"connection",{configurable:true,value:{saveData:true}});
    const {container}=render(<HeroVideo/>);expect(container.querySelector("video")).toBeNull();
  });
  it("keeps the poster without a film control when autoplay is blocked",async()=>{
    play.mockImplementation(()=>Promise.reject(new DOMException("Autoplay blocked","NotAllowedError")));
    const {container}=render(<HeroVideo/>);
    await waitFor(()=>expect(play).toHaveBeenCalled());
    expect(container.querySelector("video")?.classList.contains("hero-video--playing")).toBe(false);
    expect(screen.getByRole("img")).toBeTruthy();expect(screen.queryByRole("button")).toBeNull();
  });
  it("removes failed media and retains the static poster",()=>{
    const {container}=render(<HeroVideo/>);fireEvent.error(container.querySelector("video")!);
    expect(container.querySelector("video")).toBeNull();expect(screen.getByRole("img")).toBeTruthy();
  });
  it("pauses offscreen and resumes when returning to the viewport",()=>{
    render(<HeroVideo/>);
    const calls=play.mock.calls.length;intersect(false);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();intersect(true);
    expect(play.mock.calls.length).toBe(calls+1);expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("experience moments",()=>{
  const film=(container:HTMLElement)=>container.querySelector("video.moment-film");
  it("keeps content and selectors usable without the film",()=>{
    reduced=true;const {container}=render(<ExperienceMoments/>);intersect(true);
    expect(film(container)).toBeNull();expect(screen.getByAltText(/Hoppers in a woven basket/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name:"Stillness"}));
    expect(screen.getByRole("button",{name:"Stillness"}).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/Space for a slower moment/)).toBeTruthy();
    expect(screen.getByText("A yoga moment on the homestay veranda")).toBeTruthy();
    expect(screen.getByRole("link",{name:/Explore this experience/}).getAttribute("href")).toBe("/experiences#yoga");
    const layers=container.querySelectorAll(".moment-layer");
    expect(layers[0].getAttribute("aria-hidden")).toBe("true");expect(layers[1].getAttribute("aria-hidden")).toBe("false");
  });
  it("labels the food film as an AI-generated illustration",()=>{
    render(<ExperienceMoments/>);
    expect(screen.getByText("Illustrative film · AI-generated, not the homestay's kitchen")).toBeTruthy();
  });
  it("loads the film only near the screen and plays it only for Flavour",()=>{
    const {container}=render(<ExperienceMoments/>);
    expect(film(container)).toBeNull();
    intersect(true);
    expect(film(container)?.getAttribute("src")).toBe("/media/sri-lankan-food-film.mp4");
    expect(play).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Discovery"}));
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  });
  it("falls back to the still when the film fails or motion becomes reduced",()=>{
    const {container}=render(<ExperienceMoments/>);intersect(true);
    fireEvent.error(film(container)!);
    expect(film(container)).toBeNull();expect(screen.getByAltText(/Hoppers in a woven basket/)).toBeTruthy();
    cleanup();
    const second=render(<ExperienceMoments/>);intersect(true);expect(film(second.container)).not.toBeNull();
    act(()=>{reduced=true;preferenceChange();});expect(film(second.container)).toBeNull();
  });
});
