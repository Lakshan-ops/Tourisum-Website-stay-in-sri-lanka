import type { StructureResolver } from "sanity/structure";
import { STAY_DETAILS_ID } from "@/lib/stay-details";

// Stay details is a single page, so the sidebar opens that one document instead of a list of them.
export const structure: StructureResolver = (S) => S.list().title("Website content").items([
  S.listItem().title("Stay details").id(STAY_DETAILS_ID).child(S.document().schemaType("stayDetails").documentId(STAY_DETAILS_ID).title("Stay details")),
  S.divider(),
  S.documentTypeListItem("price").title("Website prices"),
]);
