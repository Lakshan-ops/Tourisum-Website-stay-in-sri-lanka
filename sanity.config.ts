"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { priceType } from "./src/sanity/price";
import { withPriceReview } from "./src/sanity/ReviewPublish";
import { stayDetailsType } from "./src/sanity/stay-details";
import { structure } from "./src/sanity/structure";

// Stay details is one fixed document: it is not created from the "+" menu, duplicated or deleted.
const singletonActions = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name:"website-prices",
  title:"Homestay — website editor",
  projectId:process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "unconfigured",
  dataset:process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  basePath:"/studio",
  plugins:[structureTool({structure})],
  schema:{types:[priceType,stayDetailsType],templates:(templates)=>templates.filter(template=>template.schemaType!=="stayDetails")},
  document:{actions:(previous,context)=>{
    if(context.schemaType==="stayDetails")return previous.filter(action=>action.action && singletonActions.has(action.action));
    return context.schemaType==="price"?previous.map(action=>action.action==="publish"?withPriceReview(action):action):previous;
  }},
});
