import "./zod-config";
import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.email("Enter a valid email address").max(254),
  startDate: z.string().optional().default(""),
  endDate: z.string().optional().default(""),
  guestCount: z.union([z.literal(""), z.coerce.number().int().min(1).max(30)]).optional().default(""),
  interest: z.enum(["stay", "food", "yoga", "village", "ayurveda", "other"]),
  message: z.string().trim().min(10, "Please add a little more detail").max(3000),
  website: z.string().max(0).optional().default(""),
}).superRefine((value, context) => {
  const isDate = (date:string)=>/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;
  if (value.startDate && !isDate(value.startDate)) context.addIssue({ code: "custom", path: ["startDate"], message: "Choose a valid date" });
  if (value.endDate && !isDate(value.endDate)) context.addIssue({ code: "custom", path: ["endDate"], message: "Choose a valid date" });
  if (value.startDate && value.endDate && value.endDate < value.startDate) context.addIssue({ code: "custom", path: ["endDate"], message: "End date must follow start date" });
});

export type ContactInput = z.infer<typeof contactSchema>;

export function contactDeliveryReady(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.CONTACT_FORM_ENABLED === "true" && Boolean(env.RESEND_API_KEY && env.CONTACT_TO_EMAIL && env.CONTACT_FROM_EMAIL);
}
