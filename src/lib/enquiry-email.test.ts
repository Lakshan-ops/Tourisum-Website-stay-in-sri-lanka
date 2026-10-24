import {afterEach,describe,expect,it,vi} from "vitest";
import {renderEnquiryEmail} from "./enquiry-email";
import {POST} from "@/app/api/contact/route";
import type {ContactInput} from "./contact";

const enquiry:ContactInput={name:"Anuja  Perera",email:"guest@example.com",startDate:"2026-11-14",endDate:"2026-11-18",guestCount:2,interest:"food",message:"Hello!\nCan we join a cooking session?",website:""};
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.restoreAllMocks();});

describe("enquiry email template",()=>{
  it("summarises the enquiry in the subject, HTML and text",()=>{
    const email=renderEnquiryEmail(enquiry,"https://stay.example");
    expect(email.subject).toBe("New enquiry from Anuja Perera · Traditional food");
    expect(email.html).toContain("Anuja would like to hear from you.");
    expect(email.html).toContain("Sat 14 Nov 2026 → Wed 18 Nov 2026 · 4 nights");
    expect(email.html).toContain("2 guests");
    expect(email.html).toContain("Hello!<br>Can we join a cooking session?");
    expect(email.text).toContain("Dates: Sat 14 Nov 2026 → Wed 18 Nov 2026 · 4 nights");
  });
  it("escapes everything the guest typed",()=>{
    const email=renderEnquiryEmail({...enquiry,name:"<img src=x onerror=alert(1)>",message:"<script>alert('x')</script> & \"quotes\""},"https://stay.example");
    expect(email.html).not.toContain("<script>");
    expect(email.html).not.toContain("<img src=x");
    expect(email.html).toContain("&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt; &amp; &quot;quotes&quot;");
  });
  it("handles missing dates and guest count",()=>{
    const email=renderEnquiryEmail({...enquiry,startDate:"",endDate:"",guestCount:""});
    expect(email.html).toContain("Not proposed yet");
    expect(email.html).toContain("Not specified");
    expect(email.html).toContain("Sent from the enquiry form on the website.");
  });
  it("shows the logo only when mail clients can load it",()=>{
    expect(renderEnquiryEmail(enquiry,"https://stay.example").html).toContain("https://stay.example/media/brand-logo.png");
    expect(renderEnquiryEmail(enquiry,"http://localhost:3000").html).not.toContain("brand-logo.png");
  });
});

describe("contact route delivery",()=>{
  it("sends the branded HTML with a plain-text fallback",async()=>{
    vi.stubEnv("CONTACT_FORM_ENABLED","true");vi.stubEnv("RESEND_API_KEY","re_test");vi.stubEnv("CONTACT_TO_EMAIL","host@example.com");vi.stubEnv("CONTACT_FROM_EMAIL","site@example.com");
    const fetch=vi.fn().mockResolvedValue(Response.json({id:"accepted"}));vi.stubGlobal("fetch",fetch);
    const response=await POST(new Request("https://stay.example/api/contact",{method:"POST",headers:{origin:"https://stay.example","Content-Type":"application/json"},body:JSON.stringify(enquiry)}));
    expect(response.status).toBe(200);
    const sent=JSON.parse(fetch.mock.calls[0][1].body);
    expect(sent.subject).toBe("New enquiry from Anuja Perera · Traditional food");
    expect(sent.html).toContain("<!doctype html>");
    expect(sent.text).toContain("Their message:");
    expect(sent.reply_to).toBe("guest@example.com");
  });
});
