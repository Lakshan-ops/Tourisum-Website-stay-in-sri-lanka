import type { Page } from "@playwright/test";

export const pages = [
  { path: "/", title: /Homestay & Local Experiences/, heading: /Stay a little/ },
  { path: "/stay", title: /^The stay \|/, heading: /A stay that brings you closer/ },
  { path: "/experiences", title: /^Experiences \|/, heading: /Experience the everyday/ },
  { path: "/explore", title: /^Explore the area \|/, heading: /Go a little further/ },
  { path: "/contact", title: /^Contact & location \|/, heading: /Start with a hello/ },
  { path: "/credits", title: /^Photography & film credits \|/, heading: /Images with a place and a source/ },
] as const;

/** Scrolls to the bottom in steps so lazy images and in-view effects load, then returns to the top. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
}
