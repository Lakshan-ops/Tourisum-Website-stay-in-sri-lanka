import { mkdir, writeFile } from "node:fs/promises";

const files = [
  ["Sri Lanka, Bentota, beach (1).JPG", "bentota-shore.jpg", 1920],
  ["Around the village.jpg", "village-cycling.jpg", 1200],
  ["Kaluthara Bodhiya.jpg", "kalutara-bodhiya.jpg", 1500],
  ["Tradtional Sri Lankan Pottery.jpg", "sri-lankan-pottery.jpg", 1080],
  ["Coconut tree srilanka.jpg", "coconut-palms.jpg", 1400],
];

await mkdir("public/media", { recursive: true });
for (const [title, filename, width] of files) {
  const api = new URL("https://commons.wikimedia.org/w/api.php");
  api.searchParams.set("action", "query");
  api.searchParams.set("format", "json");
  api.searchParams.set("prop", "imageinfo");
  api.searchParams.set("iiprop", "url|size");
  api.searchParams.set("iiurlwidth", String(width));
  api.searchParams.set("titles", `File:${title}`);
  const meta = await (await fetch(api)).json();
  const page = Object.values(meta.query.pages)[0];
  const info = page.imageinfo?.[0];
  if (!info) throw new Error(`No image data for ${title}`);
  const image = await fetch(info.thumburl || info.url);
  if (!image.ok) throw new Error(`${image.status} downloading ${title}`);
  await writeFile(`public/media/${filename}`, Buffer.from(await image.arrayBuffer()));
  console.log(`${filename}: ${info.width}x${info.height}`);
}

