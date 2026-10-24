import {describe,expect,it} from "vitest";
import {clientAddress,createRateLimiter} from "./rate-limit";

describe("enquiry rate limit",()=>{
  it("allows the limit within a window, then blocks until the window ends",()=>{
    const allow=createRateLimiter({limit:2,windowMs:1000});
    expect([allow("a",0),allow("a",10),allow("a",20)]).toEqual([true,true,false]);
    expect(allow("b",20)).toBe(true);
    expect(allow("a",1000)).toBe(true);
  });
  it("stays within its key cap when many clients arrive",()=>{
    const allow=createRateLimiter({limit:1,windowMs:1000,maxKeys:3});
    for(const key of ["a","b","c","d","e"])expect(allow(key,0)).toBe(true);
    // The oldest clients were dropped to make room, so they start a fresh window.
    expect(allow("a",0)).toBe(true);
    expect(allow("e",0)).toBe(false);
  });
  it("reads the client address from Netlify's header, then the first forwarded address",()=>{
    expect(clientAddress(new Headers({"x-nf-client-connection-ip":"203.0.113.9","x-forwarded-for":"198.51.100.1"}))).toBe("203.0.113.9");
    expect(clientAddress(new Headers({"x-forwarded-for":"198.51.100.1, 10.0.0.2"}))).toBe("198.51.100.1");
    expect(clientAddress(new Headers())).toBe("unknown");
  });
});
