import {afterEach,describe,expect,it,vi} from "vitest";
import {contactSchema} from "./contact";
import {priceSchema,validatePublishedPrices} from "./price-model";
import {getPublishedPrices} from "./prices";
import {POST} from "@/app/api/contact/route";

const price={_id:"price-yoga",target:"yoga",amount:2500,currency:"LKR",chargingUnit:"per session",inclusions:[]};
const enquiry={name:"Test Visitor",email:"visitor@example.com",interest:"stay",message:"Please share the current room arrangements."};
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();});

describe("published price boundary",()=>{
  it("rejects invalid amounts, currencies and charging units",()=>{
    for(const patch of [{amount:-1},{amount:0},{amount:Infinity},{currency:"XYZ"},{chargingUnit:"per booking"}])expect(priceSchema.safeParse({...price,...patch}).success).toBe(false);
  });
  it("excludes drafts, release versions and malformed records",()=>{
    expect(validatePublishedPrices([price,{...price,_id:"drafts.price-yoga"},{...price,_id:"versions.release.price-yoga"},{...price,amount:-5}])).toEqual([price]);
  });
  it("accepts unset optional fields returned as null by a Sanity projection",()=>{
    expect(validatePublishedPrices([{...price,roomId:null,inclusions:null}])).toEqual([{...price,roomId:undefined,inclusions:[]}]);
  });
  it("requests published content without credentials and refreshes after 60 seconds",async()=>{
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID","project123");vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET","production");
    vi.stubEnv("SANITY_API_TOKEN","must-never-be-used");
    const fetch=vi.fn().mockResolvedValue(Response.json({result:[price,{...price,_id:"drafts.secret"}]}));vi.stubGlobal("fetch",fetch);
    expect(await getPublishedPrices()).toEqual([price]);
    const [url,options]=fetch.mock.calls[0];
    expect(new URL(url).searchParams.get("perspective")).toBe("published");
    expect(options).toEqual({next:{revalidate:60}});
    expect(JSON.stringify(options)).not.toContain("must-never-be-used");
  });
  it("uses the contact-rate fallback when the CMS is unavailable",async()=>{
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID","project123");vi.stubGlobal("fetch",vi.fn().mockRejectedValue(new Error("offline")));
    expect(await getPublishedPrices()).toEqual([]);
  });
});

describe("enquiry validation and delivery",()=>{
  it("validates dates, email, guest count and the anti-spam field",()=>{
    for(const patch of [{email:"bad"},{guestCount:0},{startDate:"2026-02-31"},{startDate:"2026-10-24",endDate:"2026-10-22"},{website:"spam"}])expect(contactSchema.safeParse({...enquiry,...patch}).success).toBe(false);
    expect(contactSchema.safeParse(enquiry).success).toBe(true);
  });
  it("does not report success without delivery credentials",async()=>{
    vi.stubEnv("RESEND_API_KEY","");
    expect((await POST(new Request("http://localhost/api/contact",{method:"POST",body:JSON.stringify(enquiry)}))).status).toBe(503);
  });
  it("rejects requests originating from another website",async()=>{
    ready();expect((await POST(new Request("http://localhost/api/contact",{method:"POST",headers:{origin:"https://unrelated.example"},body:JSON.stringify(enquiry)}))).status).toBe(403);
  });
  it("does not send invalid input to the delivery service",async()=>{
    ready();const fetch=vi.fn();vi.stubGlobal("fetch",fetch);
    expect((await send({...enquiry,email:"bad"})).status).toBe(400);expect(fetch).not.toHaveBeenCalled();
  });
  it("reports provider failures and network errors without false success",async()=>{
    ready();vi.stubGlobal("fetch",vi.fn().mockResolvedValue(Response.json({error:"rejected"},{status:400})));
    expect((await send(enquiry)).status).toBe(502);
    vi.stubGlobal("fetch",vi.fn().mockRejectedValue(new Error("offline")));expect((await send(enquiry)).status).toBe(502);
  });
  it("reports success only after the provider accepts the email",async()=>{
    ready();const fetch=vi.fn().mockResolvedValue(Response.json({id:"accepted-message-id"}));vi.stubGlobal("fetch",fetch);
    const response=await send(enquiry);expect(response.status).toBe(200);expect(await response.json()).toEqual({ok:true});
    const sent=JSON.parse(fetch.mock.calls[0][1].body);expect(sent.reply_to).toBe(enquiry.email);expect(sent.to).toEqual(["host@example.com"]);
  });
});
function ready(){vi.stubEnv("CONTACT_FORM_ENABLED","true");vi.stubEnv("RESEND_API_KEY","test-key");vi.stubEnv("CONTACT_TO_EMAIL","host@example.com");vi.stubEnv("CONTACT_FROM_EMAIL","website@example.com");}
function send(value:unknown){return POST(new Request("http://localhost/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(value)}));}
