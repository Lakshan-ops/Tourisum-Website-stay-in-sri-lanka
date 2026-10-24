import {describe,expect,it,vi} from "vitest";
import nextConfig from "../../next.config";
import {publicContentSecurityPolicy,securityHeaders,studioContentSecurityPolicy} from "./security-headers";
import {contactSchema} from "./contact";
import {config} from "zod";

const directives=(policy:string)=>Object.fromEntries(policy.split("; ").map(part=>{const [name,...values]=part.split(" ");return [name,values];}));
const rule=(source:string)=>securityHeaders().find(item=>item.source===source)!;
const header=(source:string,key:string)=>rule(source).headers.find(item=>item.key===key)?.value;

describe("security headers",()=>{
  it("limits public pages to this origin and blocks framing and plugins",()=>{
    const csp=directives(publicContentSecurityPolicy());
    for(const name of ["default-src","media-src","font-src","connect-src","base-uri","form-action"])expect(csp[name]).toEqual(["'self'"]);
    expect(csp["frame-ancestors"]).toEqual(["'none'"]);
    expect(csp["object-src"]).toEqual(["'none'"]);
    expect(csp["script-src"]).not.toContain("'unsafe-eval'");
    expect(csp).toHaveProperty("upgrade-insecure-requests");
  });
  it("allows eval only for the development server's hot reload",()=>{
    expect(directives(publicContentSecurityPolicy(true))["script-src"]).toContain("'unsafe-eval'");
  });
  it("keeps the shared schemas from probing for eval, which the policy would report",()=>{
    const probe=vi.spyOn(globalThis,"Function");
    expect(config().jitless).toBe(true);
    expect(contactSchema.safeParse({name:"Test Visitor",email:"visitor@example.com",interest:"stay",message:"Please share the room arrangements."}).success).toBe(true);
    expect(probe).not.toHaveBeenCalled();
    probe.mockRestore();
  });
  it("keeps the studio's policy to rules that cannot break Sanity, and keeps it out of search",()=>{
    const csp=directives(studioContentSecurityPolicy());
    expect(Object.keys(csp).sort()).toEqual(["base-uri","frame-ancestors","object-src","upgrade-insecure-requests"]);
    expect(header("/studio/:path*","X-Robots-Tag")).toBe("noindex, nofollow");
  });
  it("matches the public policy everywhere except the studio",()=>{
    const pattern=new RegExp(`^${rule("/((?!studio).*)").source}$`);
    for(const path of ["/","/stay","/contact","/api/contact"])expect(pattern.test(path)).toBe(true);
    for(const path of ["/studio","/studio/structure/price"])expect(pattern.test(path)).toBe(false);
  });
  it("sends the shared headers on every path and hides the framework",async()=>{
    expect(header("/:path*","X-Frame-Options")).toBe("DENY");
    expect(header("/:path*","Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(header("/:path*","Permissions-Policy")).toContain("camera=()");
    expect(nextConfig.poweredByHeader).toBe(false);
    expect(await nextConfig.headers?.()).toEqual(securityHeaders(false));
  });
});
