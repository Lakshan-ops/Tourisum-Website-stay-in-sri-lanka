"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { priceType } from "./src/sanity/price";
import { withPriceReview } from "./src/sanity/ReviewPublish";

export default defineConfig({
  name:"website-prices",
  title:"Homestay — price editor",
  projectId:process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "unconfigured",
  dataset:process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  basePath:"/studio",
  plugins:[structureTool()],
  schema:{types:[priceType]},
  document:{actions:(previous,context)=>context.schemaType==="price"?previous.map(action=>action.action==="publish"?withPriceReview(action):action):previous},
});
