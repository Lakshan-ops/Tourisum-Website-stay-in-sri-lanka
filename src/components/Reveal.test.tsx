// @vitest-environment jsdom
import {act,cleanup,render} from "@testing-library/react";
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {Reveal} from "./Reveal";

let reduced=false;
let observers:Array<{callback:(entries:IntersectionObserverEntry[])=>void;options?:IntersectionObserverInit;disconnect:ReturnType<typeof vi.fn>}>;
let animate:ReturnType<typeof vi.fn>;

beforeEach(()=>{
  reduced=false;observers=[];
  vi.stubGlobal("matchMedia",()=>({matches:reduced}));
  vi.stubGlobal("IntersectionObserver",class{
    disconnect=vi.fn();
    constructor(callback:(entries:IntersectionObserverEntry[])=>void,options?:IntersectionObserverInit){observers.push({callback,options,disconnect:this.disconnect});}
    observe(){}
  });
  animate=vi.fn();
  Object.defineProperty(HTMLElement.prototype,"animate",{configurable:true,value:animate});
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();delete (HTMLElement.prototype as Partial<HTMLElement>).animate;});
const intersect=(visible:boolean)=>act(()=>observers[0].callback([{isIntersecting:visible} as IntersectionObserverEntry]));

describe("scroll reveal",()=>{
  it("fades the section in once, the first time it scrolls into view",()=>{
    render(<Reveal className="intro">Content</Reveal>);
    expect(observers[0].options).toEqual({rootMargin:"0px 0px -8% 0px",threshold:0.15});
    intersect(false);
    expect(animate).not.toHaveBeenCalled();
    intersect(true);
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.calls[0][0]).toEqual([{opacity:0.68,transform:"translateY(18px)"},{opacity:1,transform:"translateY(0px)"}]);
    expect(animate.mock.calls[0][1]).toEqual({duration:620,easing:"ease-out"});
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
  it("shows the content at once for reduced motion",()=>{
    reduced=true;
    const {getByText}=render(<Reveal>Content</Reveal>);
    expect(observers).toHaveLength(0);
    expect(getByText("Content").getAttribute("style")).toBeNull();
  });
  it("leaves the content visible where the browser lacks the animation API",()=>{
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    render(<Reveal>Content</Reveal>);
    expect(observers).toHaveLength(0);
  });
  it("stops observing when the section unmounts",()=>{
    const {unmount}=render(<Reveal>Content</Reveal>);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
