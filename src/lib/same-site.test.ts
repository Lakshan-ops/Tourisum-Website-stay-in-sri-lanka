import {describe,expect,it} from "vitest";
import {fromThisSite} from "./same-site";

// On Netlify the function sees the deploy permalink, not the domain the visitor used.
const permalink="https://6adc884d85884e36f1eebdef--stay-in-sri-lanka.netlify.app/api/contact";
const request=(headers:Record<string,string>,url=permalink)=>new Request(url,{method:"POST",headers});

describe("same-site check",()=>{
  it("accepts the site's own form on the custom and Netlify domains",()=>{
    expect(fromThisSite(request({"sec-fetch-site":"same-origin",origin:"https://stayinsrilanka.live"}))).toBe(true);
    expect(fromThisSite(request({"sec-fetch-site":"same-origin",origin:"https://stay-in-sri-lanka.netlify.app"}))).toBe(true);
  });
  it("refuses requests the browser marks as coming from elsewhere, whatever Origin says",()=>{
    for(const site of ["cross-site","same-site","none"])expect(fromThisSite(request({"sec-fetch-site":site,origin:"https://stayinsrilanka.live","x-forwarded-host":"stayinsrilanka.live"}))).toBe(false);
  });
  it("without Sec-Fetch-Site, matches Origin against the host the request was sent to",()=>{
    expect(fromThisSite(request({origin:"https://stayinsrilanka.live","x-forwarded-host":"stayinsrilanka.live"}))).toBe(true);
    expect(fromThisSite(request({origin:"https://stayinsrilanka.live","x-forwarded-host":"stayinsrilanka.live, proxy.internal"}))).toBe(true);
    expect(fromThisSite(request({origin:"http://localhost:3100"},"http://localhost:3100/api/contact"))).toBe(true);
    expect(fromThisSite(request({origin:"https://unrelated.example","x-forwarded-host":"stayinsrilanka.live"}))).toBe(false);
  });
  it("refuses requests with no Origin or an unreadable one",()=>{
    expect(fromThisSite(request({"x-forwarded-host":"stayinsrilanka.live"}))).toBe(false);
    expect(fromThisSite(request({origin:"null","x-forwarded-host":"stayinsrilanka.live"}))).toBe(false);
  });
});
