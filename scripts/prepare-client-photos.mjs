import sharp from "sharp";
import {mkdir,writeFile} from "node:fs/promises";
const photos=[
 ["WhatsApp Image 2026-10-21 at 07.56.27 (1).jpeg","veranda"],
 ["WhatsApp Image 2026-10-21 at 07.56.27 (2).jpeg","veranda-garden"],
 ["WhatsApp Image 2026-10-21 at 07.56.25.jpeg","bedroom"],
 ["WhatsApp Image 2026-10-21 at 07.56.26 (2).jpeg","garden"],
 ["WhatsApp Image 2026-10-21 at 07.56.32 (1).jpeg","yoga"],
 ["WhatsApp Image 2026-10-21 at 07.56.23 (1).jpeg","rice-curry"],
 ["WhatsApp Image 2026-10-21 at 07.56.24 (1).jpeg","string-hoppers"],
];
await mkdir("public/media/client",{recursive:true});
const register=[];
for(const [source,name] of photos){
 const result=await sharp(`/Users/lakshan/Downloads/${source}`).rotate().resize({width:1600,height:1600,fit:"inside",withoutEnlargement:true}).webp({quality:85}).toFile(`public/media/client/${name}.webp`);
 register.push({source,output:`/media/client/${name}.webp`,width:result.width,height:result.height,bytes:result.size});
}
await writeFile("docs/client-photo-register.json",JSON.stringify(register,null,2)+"\n");
console.log(JSON.stringify(register));
