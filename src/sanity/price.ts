import { defineField, defineType } from "sanity";
import { chargingUnits, currencies, priceTargets } from "@/lib/price-model";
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
      const count=await context.getClient({apiVersion:"2025-02-19"}).fetch<number>('count(*[_type == "price" && target == $target && coalesce(roomId, "") == $roomId && !(_id in [$id,$draftId])])',{target:value,roomId:context.document?.roomId || "",id,draftId:`drafts.${id}`});
      return count===0 || "A price for this item already exists. Edit that document instead.";
    }) }),
    defineField({name:"roomId",title:"Approved room",type:"string",description:"Leave blank for a general accommodation rate. Room options come from the host-approved room inventory.",hidden:({document})=>document?.target!=="stay" || business.roomTypes.length===0,options:{list:business.roomTypes.map(room=>({title:room.name,value:room.id}))}}),
    defineField({ name: "amount", title: "Amount", type: "number", validation: Rule=>Rule.required().positive().max(1_000_000_000) }),
    defineField({ name: "currency", title: "Currency", type: "string", options:{list:[...currencies]}, description: "Select the currency approved by the host.", validation: Rule=>Rule.required().custom(value=>!value || (currencies as readonly string[]).includes(value) || "Choose a supported currency") }),
    defineField({ name: "chargingUnit", title: "Charging unit", type: "string", options: { list: [...chargingUnits] }, validation: Rule=>Rule.required() }),
    defineField({ name: "inclusions", title: "What is included", type: "array", of:[{type:"string",validation:Rule=>Rule.required().min(1)}], validation: Rule=>Rule.max(12) }),
  ],
  preview: { select: { title: "target", amount: "amount", currency: "currency", unit: "chargingUnit" }, prepare({title,amount,currency,unit}) { return { title:title?String(title).replace(/^./,c=>c.toUpperCase()):"New website price", subtitle:amount?`${amount} ${currency || ""} ${unit || ""}`:"Draft price" }; } },
});
