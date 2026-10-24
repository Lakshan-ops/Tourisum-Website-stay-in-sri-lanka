import { defineField, defineType } from "sanity";
import { stayDetailLimits } from "@/lib/stay-details";

const blankNote = "Leave blank to show \"Ask the host\".";
const field = (name: string, title: string, description: string, max: number) => defineField({ name, title, type: "string", description: `${description} ${blankNote}`, validation: Rule => Rule.max(max) });

export const stayDetailsType = defineType({
  name: "stayDetails",
  title: "Stay details",
  type: "document",
  description: "The \"Practical details\" section of the stay page. Published changes appear on the website within about a minute.",
  fieldsets: [
    { name: "summary", title: "Summary cards", description: "The two small cards under \"Plan with clarity.\"", options: { columns: 2 } },
    { name: "list", title: "\"What to ask before booking\" list" },
  ],
  fields: [
    { ...field("roomsAndOccupancy", "Rooms & occupancy", "A short summary, for example \"2 double rooms, up to 4 guests\".", stayDetailLimits.summary), fieldset: "summary" },
    { ...field("mealsAndInclusions", "Meals & inclusions", "A short summary, for example \"Breakfast included\".", stayDetailLimits.summary), fieldset: "summary" },
    { ...field("roomTypes", "Room types", "For example \"Double room, family room\".", stayDetailLimits.fact), fieldset: "list" },
    { ...field("occupancy", "Occupancy", "For example \"Up to 2 adults and 1 child per room\".", stayDetailLimits.fact), fieldset: "list" },
    { ...field("facilities", "Facilities", "For example \"Wi-Fi, fan, hot water, garden veranda\".", stayDetailLimits.fact), fieldset: "list" },
    { ...field("meals", "Meals", "For example \"Breakfast included; dinner on request\".", stayDetailLimits.fact), fieldset: "list" },
    { ...field("checkIn", "Check-in time", "For example \"2:00 PM\".", stayDetailLimits.time), fieldset: "list" },
    { ...field("checkOut", "Check-out time", "For example \"11:00 AM\".", stayDetailLimits.time), fieldset: "list" },
    defineField({ name: "policies", title: "House policies", type: "array", fieldset: "list", of: [{ type: "string", validation: Rule => Rule.required().max(stayDetailLimits.policy) }], description: `One policy per line, for example "No smoking indoors". ${blankNote}`, validation: Rule => Rule.max(stayDetailLimits.policies) }),
  ],
  preview: { prepare: () => ({ title: "Stay details", subtitle: "Practical details on the stay page" }) },
});
