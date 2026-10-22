"use client";

import { useEffect, useState } from "react";
import { contactSchema } from "@/lib/contact";

type Fields = Record<string, string>;
const initial = { name: "", email: "", startDate: "", endDate: "", guestCount: "", interest: "stay", message: "", website: "" };

export function ContactForm() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Fields>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [responseMessage, setResponseMessage] = useState("");

  useEffect(() => {
    const interest = new URLSearchParams(window.location.search).get("interest");
    if (interest && ["stay", "food", "yoga", "village", "ayurveda", "other"].includes(interest)) setValues((current) => ({ ...current, interest }));
  }, []);

  function update(field: keyof typeof initial, value: string) { setValues((current) => ({ ...current, [field]: value })); setErrors((current) => ({ ...current, [field]: "" })); }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) { setErrors(Object.fromEntries(Object.entries(parsed.error.flatten().fieldErrors).map(([key, messages]) => [key, messages?.[0] ?? "Invalid value"]))); return; }
    setStatus("sending"); setResponseMessage("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const result = await response.json();
      if (!response.ok) { setStatus("error"); setResponseMessage(result.error || "Delivery failed. Please use the external listing link."); return; }
      setStatus("sent"); setResponseMessage("Your enquiry was sent. The host will reply using the email you provided.");
      setValues(initial);
    } catch { setStatus("error"); setResponseMessage("Delivery failed. Please use the external listing link."); }
  }

  return <form onSubmit={submit} noValidate><div className="field"><label htmlFor="name">Name *</label><input id="name" name="name" autoComplete="name" value={values.name} onChange={(e) => update("name", e.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} required />{errors.name && <p className="field-error" id="name-error">{errors.name}</p>}</div><div className="field"><label htmlFor="email">Email *</label><input id="email" name="email" type="email" autoComplete="email" value={values.email} onChange={(e) => update("email", e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} required />{errors.email && <p className="field-error" id="email-error">{errors.email}</p>}</div><div className="detail-meta"><div className="field"><label htmlFor="startDate">Proposed arrival</label><input id="startDate" name="startDate" type="date" value={values.startDate} onChange={(e) => update("startDate", e.target.value)} />{errors.startDate && <p className="field-error">{errors.startDate}</p>}</div><div className="field"><label htmlFor="endDate">Proposed departure</label><input id="endDate" name="endDate" type="date" value={values.endDate} onChange={(e) => update("endDate", e.target.value)} />{errors.endDate && <p className="field-error">{errors.endDate}</p>}</div></div><div className="detail-meta"><div className="field"><label htmlFor="guestCount">Guests</label><input id="guestCount" name="guestCount" type="number" min="1" max="30" value={values.guestCount} onChange={(e) => update("guestCount", e.target.value)} />{errors.guestCount && <p className="field-error">{errors.guestCount}</p>}</div><div className="field"><label htmlFor="interest">Interested in</label><select id="interest" name="interest" value={values.interest} onChange={(e) => update("interest", e.target.value)}><option value="stay">The stay</option><option value="food">Traditional food</option><option value="yoga">Yoga</option><option value="village">Village life & cycling</option><option value="ayurveda">Ayurveda referral</option><option value="other">Something else</option></select></div></div><div className="field"><label htmlFor="message">Message *</label><textarea id="message" name="message" value={values.message} onChange={(e) => update("message", e.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} required />{errors.message && <p className="field-error" id="message-error">{errors.message}</p>}</div><div className="sr-only"><label htmlFor="website">Website</label><input id="website" name="website" value={values.website} onChange={(e) => update("website", e.target.value)} tabIndex={-1} autoComplete="off" /></div><button className="button" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send your enquiry"} <span aria-hidden="true">↗</span></button>{responseMessage && <p className={`form-status ${status === "error" ? "form-status--error" : ""}`} role="status">{responseMessage}</p>}</form>;
}
