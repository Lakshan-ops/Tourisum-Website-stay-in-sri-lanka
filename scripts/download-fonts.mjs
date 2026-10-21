import {mkdir,writeFile} from "node:fs/promises";
const fonts=[
  ["Bricolage Grotesque:wght@600","bricolage-grotesque","bricolagegrotesque"],
  ["Manrope:wght@400..600","manrope","manrope"],
  ["Space Mono:wght@400","space-mono","spacemono"],
  ["Caveat:wght@500","caveat","caveat"],
];
await mkdir("src/app/fonts",{recursive:true});
for(const [family,file,folder] of fonts){
 const css=await(await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&display=swap`,{headers:{"User-Agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"}})).text();
 const latin=[...css.matchAll(/@font-face\s*\{[\s\S]*?\}/g)].find(match=>match[0].includes("U+0000-00FF"))?.[0];
 if(!latin)throw new Error(`Latin subset not found: ${file}`);
 const url=latin.match(/url\(([^)]+)\)/)?.[1];if(!url)throw new Error("Font URL missing");
 const response=await fetch(url);if(!response.ok)throw new Error(String(response.status));
 await writeFile(`src/app/fonts/${file}.woff2`,Buffer.from(await response.arrayBuffer()));
 const license=await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${folder}/OFL.txt`);if(!license.ok)throw new Error("Font licence unavailable");
 await writeFile(`src/app/fonts/${file}-OFL.txt`,await license.text());
 console.log(`${file}: Latin WOFF2 saved`);
}
