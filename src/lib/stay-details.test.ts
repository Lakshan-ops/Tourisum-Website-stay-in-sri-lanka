import {afterEach,describe,expect,it,vi} from "vitest";
import {ASK_THE_HOST,getStayDetails,stayFacts,validateStayDetails} from "./stay-details";

afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();});
const value=(facts:ReturnType<typeof stayFacts>,label:string)=>facts.list.find(fact=>fact.label===label)?.value;

describe("stay details",()=>{
  it("shows \"Ask the host\" for everything until details are published",()=>{
    const facts=stayFacts({});
    expect(facts.roomsAndOccupancy).toBe(ASK_THE_HOST);
    expect(facts.mealsAndInclusions).toBe(ASK_THE_HOST);
    expect(facts.list.map(fact=>fact.label)).toEqual(["Room types","Occupancy","Facilities","Meals","Check-in / check-out","Policies"]);
    expect(facts.list.every(fact=>fact.value===ASK_THE_HOST)).toBe(true);
  });
  it("shows each published detail in its place",()=>{
    const facts=stayFacts({roomsAndOccupancy:"2 double rooms",mealsAndInclusions:"Breakfast included",roomTypes:"Double room",occupancy:"Up to 2 adults",facilities:"Wi-Fi, fan",meals:"Breakfast; dinner on request",checkIn:"2:00 PM",checkOut:"11:00 AM",policies:["No smoking indoors","Quiet after 10 PM"]});
    expect([facts.roomsAndOccupancy,facts.mealsAndInclusions]).toEqual(["2 double rooms","Breakfast included"]);
    expect(facts.list.map(fact=>fact.value)).toEqual(["Double room","Up to 2 adults","Wi-Fi, fan","Breakfast; dinner on request","2:00 PM / 11:00 AM","No smoking indoors; Quiet after 10 PM"]);
  });
  it("asks the host for whichever check-in or check-out time is missing",()=>{
    expect(value(stayFacts({checkIn:"2:00 PM"}),"Check-in / check-out")).toBe(`2:00 PM / ${ASK_THE_HOST}`);
    expect(value(stayFacts({checkOut:"11:00 AM"}),"Check-in / check-out")).toBe(`${ASK_THE_HOST} / 11:00 AM`);
  });
  it("treats blank text as not provided and drops only the fields that fail validation",()=>{
    expect(validateStayDetails({occupancy:"   ",facilities:" Wi-Fi ",meals:"x".repeat(161),policies:["No smoking indoors","  ",42]})).toEqual({facilities:"Wi-Fi",policies:["No smoking indoors"]});
    expect(validateStayDetails(null)).toEqual({});
    expect(validateStayDetails("unexpected")).toEqual({});
  });
  it("reads only the published Stay details document, without credentials",async()=>{
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID","project123");vi.stubEnv("SANITY_API_TOKEN","must-never-be-used");
    const fetch=vi.fn().mockResolvedValue(Response.json({result:{occupancy:"Up to 2 adults"}}));vi.stubGlobal("fetch",fetch);
    expect(await getStayDetails()).toEqual({occupancy:"Up to 2 adults"});
    const [url,options]=fetch.mock.calls[0];
    expect(new URL(url).searchParams.get("perspective")).toBe("published");
    expect(new URL(url).searchParams.get("query")).toContain('*[_id == "stayDetails"][0]');
    expect(options).toEqual({next:{revalidate:60}});
  });
  it("falls back to \"Ask the host\" when the editor is not set up or unreachable",async()=>{
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID","");
    expect(await getStayDetails()).toEqual({});
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID","project123");vi.stubGlobal("fetch",vi.fn().mockRejectedValue(new Error("offline")));
    expect(await getStayDetails()).toEqual({});
  });
});
