import { NextResponse } from "next/server";
import { contactDeliveryReady, contactSchema } from "@/lib/contact";
import { renderEnquiryEmail } from "@/lib/enquiry-email";
import { clientAddress, createRateLimiter } from "@/lib/rate-limit";

// The form sends well under 4 KB; the cap leaves room for a 3,000-character message in any script.
const MAX_BODY_BYTES = 16_384;
const allowEnquiry = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

export async function POST(request: Request) {
  // Browsers always send Origin on a fetch POST, so a missing one means the request did not come from this site's form.
  if(request.headers.get("origin")!==new URL(request.url).origin)return NextResponse.json({error:"Please send your enquiry from this website."},{status:403});
  if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return NextResponse.json({error:"Invalid request"},{status:415});
  if(Number(request.headers.get("content-length"))>MAX_BODY_BYTES)return NextResponse.json({error:"Your enquiry is too long."},{status:413});
  if (!contactDeliveryReady()) return NextResponse.json({ error: "Direct enquiries are unavailable. Please use the external listing link." }, { status: 503 });
  if(!allowEnquiry(clientAddress(request.headers)))return NextResponse.json({error:"Too many enquiries. Please wait a few minutes and try again."},{status:429,headers:{"Retry-After":"600"}});
  let input: unknown;
  try {
    // Content-Length can be absent with chunked bodies, so the size is checked again on the text itself.
    const body = await request.text();
    if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return NextResponse.json({ error: "Your enquiry is too long." }, { status: 413 });
    input = JSON.parse(body);
  }
  catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form fields.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  const data = parsed.data;
  const email = renderEnquiryEmail(data, new URL(request.url).origin);
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.CONTACT_FROM_EMAIL, to: [process.env.CONTACT_TO_EMAIL], reply_to: data.email, subject: email.subject, html: email.html, text: email.text }),
      cache: "no-store",
    });
    const delivery=await result.json();
    // Log the provider's reason (never the enquiry itself) so misconfiguration shows up in server logs.
    if (!result.ok || typeof delivery.id!=="string" || !delivery.id) { console.error("Contact delivery rejected:", result.status, delivery?.name, delivery?.message); return NextResponse.json({ error: "We could not send your enquiry. Please try the external listing link." }, { status: 502 }); }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact delivery failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "We could not send your enquiry. Please try the external listing link." }, { status: 502 });
  }
}
