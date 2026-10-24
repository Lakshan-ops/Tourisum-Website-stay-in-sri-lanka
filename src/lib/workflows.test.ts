import {afterEach,describe,expect,it,vi} from "vitest";
import {contactSchema} from "./contact";
import {formatPrice,priceSchema,ratesFor,validatePublishedPrices} from "./price-model";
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
  it("treats a blank rate name as the main rate and caps its length",()=>{
    expect(validatePublishedPrices([{...price,rateName:null},{...price,rateName:"  "},{...price,rateName:" Child (under 12) "}]).map(item=>item.rateName)).toEqual([undefined,undefined,"Child (under 12)"]);
    expect(priceSchema.safeParse({...price,rateName:"x".repeat(41)}).success).toBe(false);
    expect(priceSchema.safeParse({...price,chargingUnit:"per person per night"}).success).toBe(true);
  });
  it("lists an item's main rate first, then named rates from highest to lowest",()=>{
    const stay={...priceSchema.parse(price),target:"stay" as const,chargingUnit:"per night" as const};
    const rates=[{...stay,_id:"child",rateName:"Child (under 12)",amount:25},{...stay,_id:"main",amount:60},{...stay,_id:"single",rateName:"One person",amount:35},{...stay,_id:"room",roomId:"garden",amount:80},priceSchema.parse(price)];
    expect(ratesFor(rates,"stay").map(rate=>rate._id)).toEqual(["main","single","child"]);
    expect(ratesFor(rates,"stay","garden").map(rate=>rate._id)).toEqual(["room"]);
    expect(ratesFor(rates,"food")).toEqual([]);
  });
  it("names the rate in the editor's review summary",()=>{
    expect(formatPrice({...priceSchema.parse(price),rateName:"One person"})).toBe("One person: 2,500 LKR per session");
    expect(formatPrice(priceSchema.parse(price))).toBe("2,500 LKR per session");
  });
  it("requests the rate name from the CMS",async()=>{
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID","project123");
    const fetch=vi.fn().mockResolvedValue(Response.json({result:[{...price,rateName:"One person"}]}));vi.stubGlobal("fetch",fetch);
    expect(await getPublishedPrices()).toEqual([{...price,rateName:"One person"}]);
    expect(new URL(fetch.mock.calls[0][0]).searchParams.get("query")).toContain("rateName");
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
    expect((await send(enquiry)).status).toBe(503);
  });
  it("rejects requests originating from another website or sent without an origin",async()=>{
    ready();const fetch=vi.fn();vi.stubGlobal("fetch",fetch);
    expect((await send(enquiry,{origin:"https://unrelated.example"})).status).toBe(403);
    expect((await POST(new Request("http://localhost/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(enquiry)}))).status).toBe(403);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("accepts the site's own form when the server sees a different internal address, as on Netlify",async()=>{
    ready();vi.stubGlobal("fetch",vi.fn().mockResolvedValue(Response.json({id:"accepted-message-id"})));
    const response=await POST(new Request("https://6adc884d85884e36f1eebdef--stay-in-sri-lanka.netlify.app/api/contact",{method:"POST",headers:{origin:"https://stayinsrilanka.live","sec-fetch-site":"same-origin","Content-Type":"application/json","x-forwarded-for":"198.51.100.200"},body:JSON.stringify(enquiry)}));
    expect(response.status).toBe(200);
  });
  it("accepts only JSON bodies",async()=>{
    ready();
    expect((await send(enquiry,{"Content-Type":"text/plain"})).status).toBe(415);
    expect((await send(enquiry,{"Content-Type":"application/x-www-form-urlencoded"})).status).toBe(415);
  });
  it("rejects oversized bodies whether or not they declare their length",async()=>{
    ready();const fetch=vi.fn();vi.stubGlobal("fetch",fetch);
    expect((await send(enquiry,{"Content-Length":"20000"})).status).toBe(413);
    expect((await send({...enquiry,message:"x".repeat(20_000)})).status).toBe(413);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("limits each client to five enquiries in ten minutes",async()=>{
    ready();vi.stubGlobal("fetch",vi.fn().mockImplementation(async()=>Response.json({id:"accepted-message-id"})));
    const from={"x-nf-client-connection-ip":"203.0.113.50"};
    for(let attempt=0;attempt<5;attempt++)expect((await send(enquiry,from)).status).toBe(200);
    const limited=await send(enquiry,from);
    expect(limited.status).toBe(429);expect(limited.headers.get("Retry-After")).toBe("600");
    expect((await send(enquiry,{"x-nf-client-connection-ip":"203.0.113.51"})).status).toBe(200);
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
// Each request comes from its own address unless a test sets one, so the rate limit only applies where a test checks it.
let client=0;
function send(value:unknown,headers:Record<string,string>={}){return POST(new Request("http://localhost/api/contact",{method:"POST",headers:{origin:"http://localhost","Content-Type":"application/json","x-forwarded-for":`198.51.100.${++client}`,...headers},body:JSON.stringify(value)}));}
