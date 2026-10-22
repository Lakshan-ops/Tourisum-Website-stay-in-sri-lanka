import { expect, test } from "@playwright/test";
import { pages, scrollThrough } from "./site";

for (const { path } of pages) {
  test.describe(`${path}`, () => {
    test("has no horizontal scrolling", async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("loads every image", async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      await page.waitForLoadState("networkidle");
      const broken = await page.locator("img").evaluateAll((images) => (images as HTMLImageElement[]).filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.currentSrc || image.src));
      expect(broken).toEqual([]);
    });

    test("logs no errors", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await page.goto(path);
      await scrollThrough(page);
      await page.waitForLoadState("networkidle");
      expect(errors).toEqual([]);
    });
  });
}
