import "./zod-config";
import { z } from "zod";
import { business } from "./content";
import { queryPublished } from "./sanity-query";

/** The one Stay details document has this fixed ID, so the editor and the site always refer to the same record. */
export const STAY_DETAILS_ID = "stayDetails";
export const ASK_THE_HOST = "Ask the host";
export const stayDetailLimits = { summary: 80, fact: 160, time: 30, policy: 200, policies: 10 } as const;

// Blank text counts as not provided, so the page falls back to "Ask the host".
const text = (max: number) => z.preprocess(value => typeof value === "string" && value.trim() ? value : undefined, z.string().trim().max(max).optional());
const stayDetailsSchema = z.object({
  roomsAndOccupancy: text(stayDetailLimits.summary),
  mealsAndInclusions: text(stayDetailLimits.summary),
  roomTypes: text(stayDetailLimits.fact),
  occupancy: text(stayDetailLimits.fact),
  facilities: text(stayDetailLimits.fact),
  meals: text(stayDetailLimits.fact),
  checkIn: text(stayDetailLimits.time),
  checkOut: text(stayDetailLimits.time),
  policies: z.preprocess(value => Array.isArray(value) ? value.filter(item => typeof item === "string" && item.trim()) : undefined, z.array(z.string().trim().max(stayDetailLimits.policy)).max(stayDetailLimits.policies).optional()),
});
export type StayDetails = z.infer<typeof stayDetailsSchema>;

/** Keeps every valid field; a field that fails validation is dropped on its own rather than hiding the rest. */
export function validateStayDetails(value: unknown): StayDetails {
  if (!value || typeof value !== "object") return {};
  const record = value as Record<string, unknown>;
  return Object.fromEntries(Object.entries(stayDetailsSchema.shape).flatMap(([key, schema]) => {
    const parsed = schema.safeParse(record[key]);
    return parsed.success && parsed.data !== undefined ? [[key, parsed.data]] : [];
  })) as StayDetails;
}

export async function getStayDetails(): Promise<StayDetails> {
  return validateStayDetails(await queryPublished(`*[_id == "${STAY_DETAILS_ID}"][0]{roomsAndOccupancy,mealsAndInclusions,roomTypes,occupancy,facilities,meals,checkIn,checkOut,policies}`));
}

/** What the stay page shows: the published detail, then any value set in code, then "Ask the host". */
export function stayFacts(details: StayDetails) {
  const checkIn = details.checkIn ?? business.checkIn;
  const checkOut = details.checkOut ?? business.checkOut;
  const policies = details.policies?.length ? details.policies : business.policies;
  return {
    roomsAndOccupancy: details.roomsAndOccupancy ?? ASK_THE_HOST,
    mealsAndInclusions: details.mealsAndInclusions ?? ASK_THE_HOST,
    list: [
      { label: "Room types", value: details.roomTypes ?? (business.roomTypes.length ? business.roomTypes.map(room => room.name).join(", ") : ASK_THE_HOST) },
      { label: "Occupancy", value: details.occupancy ?? ASK_THE_HOST },
      { label: "Facilities", value: details.facilities ?? ASK_THE_HOST },
      { label: "Meals", value: details.meals ?? business.mealArrangements ?? ASK_THE_HOST },
      { label: "Check-in / check-out", value: checkIn || checkOut ? `${checkIn ?? ASK_THE_HOST} / ${checkOut ?? ASK_THE_HOST}` : ASK_THE_HOST },
      { label: "Policies", value: policies.length ? policies.join("; ") : ASK_THE_HOST },
    ],
  };
}
