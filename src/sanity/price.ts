import { defineField, defineType } from "sanity";
import { chargingUnits, currencies, priceTargets, RATE_NAME_MAX } from "@/lib/price-model";
import { business } from "@/lib/content";

export const priceType = defineType({
  name: "price",
  title: "Website price",
  type: "document",
  description: "Prices published here update this website only. Booking.com is managed separately.",
  fields: [
    defineField({ name: "target", title: "Room or experience", type: "string", options: { list: priceTargets.map(value=>({title: value === "stay" ? "Accommodation — general rate" : value[0].toUpperCase()+value.slice(1), value})) }, validation: Rule=>Rule.required().custom(async (value,context)=>{
      if (!value) return true;
      const id=context.document?._id.replace(/^drafts\./,"");
      const rateName=typeof context.document?.rateName==="string"?context.document.rateName.trim().toLowerCase():"";
      const count=await context.getClient({apiVersion:"2025-02-19"}).fetch<number>('count(*[_type == "price" && target == $target && coalesce(roomId, "") == $roomId && lower(coalesce(rateName, "")) == $rateName && !(_id in [$id,$draftId])])',{target:value,roomId:context.document?.roomId || "",rateName,id,draftId:`drafts.${id}`});
      return count===0 || (rateName ? "This item already has a rate with this name. Edit that document instead." : "This item already has a main rate. Edit that document, or give this one a rate name.");
    }) }),
    defineField({name:"roomId",title:"Approved room",type:"string",description:"Leave blank for a general accommodation rate. Room options come from the host-approved room inventory.",hidden:({document})=>document?.target!=="stay" || business.roomTypes.length===0,options:{list:business.roomTypes.map(room=>({title:room.name,value:room.id}))}}),
    defineField({name:"rateName",title:"Rate name",type:"string",description:"Leave blank for the main rate. To add another rate for the same item, name it, for example \"Whole room\", \"One person\" or \"Child (under 12)\". Each name is shown beside its price on the website.",validation:Rule=>Rule.max(RATE_NAME_MAX).custom(value=>!value || value===value.trim() || "Remove the spaces at the start or end")}),
    defineField({ name: "amount", title: "Amount", type: "number", validation: Rule=>Rule.required().positive().max(1_000_000_000) }),
    defineField({ name: "currency", title: "Currency", type: "string", options:{list:[...currencies]}, description: "Select the currency approved by the host.", validation: Rule=>Rule.required().custom(value=>!value || (currencies as readonly string[]).includes(value) || "Choose a supported currency") }),
    defineField({ name: "chargingUnit", title: "Charging unit", type: "string", options: { list: [...chargingUnits] }, validation: Rule=>Rule.required() }),
    defineField({ name: "inclusions", title: "What is included", type: "array", of:[{type:"string",validation:Rule=>Rule.required().min(1)}], validation: Rule=>Rule.max(12) }),
  ],
  preview: { select: { title: "target", rateName: "rateName", amount: "amount", currency: "currency", unit: "chargingUnit" }, prepare({title,rateName,amount,currency,unit}) { const item=title?String(title).replace(/^./,c=>c.toUpperCase()):"New website price"; return { title:rateName?`${item} · ${rateName}`:item, subtitle:amount?`${amount} ${currency || ""} ${unit || ""}`:"Draft price" }; } },
});
