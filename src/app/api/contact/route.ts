import { NextResponse } from "next/server";
import { contactDeliveryReady, contactSchema } from "@/lib/contact";

export async function POST(request: Request) {
  const origin=request.headers.get("origin");
  if(origin && origin!==new URL(request.url).origin)return NextResponse.json({error:"Please send your enquiry from this website."},{status:403});
  if (!contactDeliveryReady()) return NextResponse.json({ error: "Direct enquiries are unavailable. Please use the external listing link." }, { status: 503 });
  let input: unknown;
  try { input = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form fields.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  const data = parsed.data;
  const body = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Dates: ${data.startDate || "Not proposed"} to ${data.endDate || "Not proposed"}`,
    `Guests: ${data.guestCount || "Not specified"}`,
    `Interest: ${data.interest}`,
    "",
    data.message,
  ].join("\n");
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.CONTACT_FROM_EMAIL, to: [process.env.CONTACT_TO_EMAIL], reply_to: data.email, subject: `Homestay enquiry: ${data.interest}`, text: body }),
      cache: "no-store",
    });
    const delivery=await result.json();
    if (!result.ok || typeof delivery.id!=="string" || !delivery.id) return NextResponse.json({ error: "We could not send your enquiry. Please try the external listing link." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "We could not send your enquiry. Please try the external listing link." }, { status: 502 });
  }
}
