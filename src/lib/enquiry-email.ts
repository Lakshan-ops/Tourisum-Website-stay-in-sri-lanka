import type { ContactInput } from "./contact";

export const interestLabels: Record<ContactInput["interest"], string> = {
  stay: "The stay",
  food: "Traditional food",
  yoga: "Yoga",
  village: "Village life & cycling",
  ayurveda: "Ayurveda referral",
  other: "Something else",
};

const colors = { green: "#1F3D30", deep: "#13281F", ivory: "#F8F3EA", white: "#FFFDF8", sand: "#F0E6D4", gold: "#F2CF8A", terra: "#B85F38", ink: "#1F2621", muted: "#5A645C", line: "#E4DCCD" };
const fonts = { body: "'Helvetica Neue',Helvetica,Arial,sans-serif", mono: "'SFMono-Regular',Menlo,Consolas,monospace" };

/** Escapes guest-supplied text for HTML; every value from the form passes through this. */
export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** "Sat 14 Nov 2026", assembled from parts so punctuation does not vary between runtimes. */
function formatDate(date: string) {
  if (!date) return "";
  const parts = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).formatToParts(new Date(`${date}T00:00:00Z`));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")} ${part("year")}`;
}

function nightsBetween(start: string, end: string) {
  if (!start || !end) return null;
  const nights = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000);
  return nights > 0 ? nights : null;
}

/** Builds the host notification for a validated enquiry: subject, branded HTML and a plain-text fallback. */
export function renderEnquiryEmail(data: ContactInput, siteOrigin?: string) {
  const name = data.name.replace(/\s+/g, " ");
  const firstName = name.split(" ")[0];
  const interest = interestLabels[data.interest];
  const arrival = formatDate(data.startDate), departure = formatDate(data.endDate);
  const nights = nightsBetween(data.startDate, data.endDate);
  const stay = arrival && departure ? `${arrival} → ${departure}${nights ? ` · ${nights} night${nights === 1 ? "" : "s"}` : ""}` : arrival ? `Arriving ${arrival}` : departure ? `Leaving ${departure}` : "Not proposed yet";
  const guests = data.guestCount ? `${data.guestCount} guest${data.guestCount === 1 ? "" : "s"}` : "Not specified";
  const subject = `New enquiry from ${name} · ${interest}`;
  const host = siteOrigin ? new URL(siteOrigin).host : "the website";
  // Mail clients cannot load images from a local dev server, so the logo appears only on deployed sites.
  const logo = siteOrigin?.startsWith("https://") ? `${siteOrigin}/media/brand-logo.png` : null;
  const replyHref = `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent("Your stay in Sri Lanka enquiry")}`;

  const rows: Array<[string, string]> = [
    ["Guest", escapeHtml(name)],
    ["Email", `<a href="mailto:${escapeHtml(data.email)}" style="color:${colors.green};text-decoration:underline;">${escapeHtml(data.email)}</a>`],
    ["Dates", escapeHtml(stay)],
    ["Guests", escapeHtml(guests)],
    ["Interested in", escapeHtml(interest)],
  ];
  const detailRows = rows.map(([label, value], index) => `<tr><td style="padding:14px 0;${index ? `border-top:1px solid ${colors.line};` : ""}font:400 11px/1.4 ${fonts.mono};letter-spacing:1.5px;text-transform:uppercase;color:${colors.terra};width:130px;vertical-align:top;">${label}</td><td style="padding:14px 0;${index ? `border-top:1px solid ${colors.line};` : ""}font:600 15px/1.5 ${fonts.body};color:${colors.ink};">${value}</td></tr>`).join("");
  const message = escapeHtml(data.message).replace(/\r?\n/g, "<br>");

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${colors.sand};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(`${name} · ${stay} · ${guests}`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${colors.sand};"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${colors.white};border-radius:24px;overflow:hidden;">
  <tr><td style="background:${colors.green};padding:28px 32px 30px;">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      ${logo ? `<td style="padding-right:12px;vertical-align:middle;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${colors.ivory};border-radius:12px;padding:5px;"><img src="${logo}" width="36" height="36" alt="" style="display:block;border:0;"></td></tr></table></td>` : ""}
      <td style="vertical-align:middle;font:600 20px/1 ${fonts.body};letter-spacing:-0.5px;color:${colors.ivory};">stay in sri lanka</td>
    </tr></table>
    <p style="margin:26px 0 8px;font:400 11px/1.4 ${fonts.mono};letter-spacing:2px;text-transform:uppercase;color:${colors.gold};">New website enquiry</p>
    <h1 style="margin:0;font:600 28px/1.15 ${fonts.body};letter-spacing:-0.8px;color:#ffffff;">${escapeHtml(firstName)} would like to hear from you.</h1>
  </td></tr>
  <tr><td style="padding:28px 32px 4px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${detailRows}</table>
  </td></tr>
  <tr><td style="padding:16px 32px 8px;">
    <p style="margin:0 0 10px;font:400 11px/1.4 ${fonts.mono};letter-spacing:1.5px;text-transform:uppercase;color:${colors.terra};">Their message</p>
    <div style="background:${colors.ivory};border-left:3px solid ${colors.gold};border-radius:14px;padding:18px 20px;font:400 15px/1.65 ${fonts.body};color:${colors.ink};">${message}</div>
  </td></tr>
  <tr><td style="padding:24px 32px 32px;">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:${colors.green};border-radius:999px;">
      <a href="${replyHref}" style="display:inline-block;padding:14px 26px;font:600 15px/1 ${fonts.body};color:#ffffff;text-decoration:none;border-radius:999px;">Reply to ${escapeHtml(firstName)} &rarr;</a>
    </td></tr></table>
    <p style="margin:14px 0 0;font:400 13px/1.5 ${fonts.body};color:${colors.muted};">Or simply reply to this email. It goes straight to ${escapeHtml(firstName)}.</p>
  </td></tr>
  <tr><td style="background:${colors.ivory};padding:18px 32px;font:400 12px/1.5 ${fonts.body};color:${colors.muted};border-top:1px solid ${colors.line};">Sent from the enquiry form on ${escapeHtml(host)}. Confirm availability and rates with the guest before they travel.</td></tr>
</table>
</td></tr></table>
</body></html>`;

  const text = [
    `New website enquiry from ${name}`,
    "",
    `Email: ${data.email}`,
    `Dates: ${stay}`,
    `Guests: ${guests}`,
    `Interested in: ${interest}`,
    "",
    "Their message:",
    data.message,
    "",
    `Reply to this email to answer ${firstName} directly.`,
  ].join("\n");

  return { subject, html, text };
}
