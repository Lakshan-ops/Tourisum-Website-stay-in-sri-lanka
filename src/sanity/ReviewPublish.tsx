"use client";

import { useState } from "react";
import type { DocumentActionComponent } from "sanity";
import { formatPrice, priceSchema } from "@/lib/price-model";

export function withPriceReview(Publish: DocumentActionComponent): DocumentActionComponent {
  const ReviewPublish: DocumentActionComponent = (props) => {
    const original = Publish(props);
    const [reviewing,setReviewing] = useState(false);
    const current=props.draft ?? props.published;
    const result=priceSchema.safeParse(current?{...current,_id:current._id.replace(/^drafts\./,"")}:current);
    if (!original) return null;
    return { ...original, label: "Review & publish", onHandle:()=>setReviewing(true), dialog: reviewing ? {
      type:"confirm", tone:"positive", confirmButtonText:"Publish website price", cancelButtonText:"Keep editing",
      message: <div><p><strong>Review this price before publication.</strong></p>{result.success?<><p>{result.data.target}: {formatPrice(result.data)}</p><p>Includes: {result.data.inclusions.join(", ") || "No inclusions listed"}</p></>:<p>Complete all required fields before publishing.</p>}<p>This changes the website only. Public pages refresh within approximately one minute. Booking.com is managed separately.</p></div>,
      onCancel:()=>setReviewing(false), onConfirm:()=>{setReviewing(false);if(result.success)original.onHandle?.();},
    } : original.dialog };
  };
  ReviewPublish.action="publish";
  return ReviewPublish;
}
