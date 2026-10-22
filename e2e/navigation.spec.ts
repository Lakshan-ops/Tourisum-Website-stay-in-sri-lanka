import { expect, test } from "@playwright/test";
import { pages } from "./site";

test.describe("every page", () => {
  for (const { path, title, heading } of pages) {
    test(`${path} loads with one heading and a main landmark`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(heading);
      await expect(page.locator("main#main-content")).toBeVisible();
    });
  }

  test("an unknown address returns 404", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
  });

  test("pages are not indexed until the site is approved", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});

test.describe("desktop navigation", () => {
  test.skip(({ isMobile }) => isMobile, "Covered by the mobile menu tests");

  test("header links reach each page and mark the current one", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    for (const [label, path] of [["The stay", "/stay"], ["Experiences", "/experiences"], ["Explore the area", "/explore"], ["Contact", "/contact"]] as const) {
      await nav.getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
    }
    await nav.getByRole("link", { name: "Enquire" }).click();
    await expect(page).toHaveURL("/contact");
  });

  test("the logo returns home", async ({ page }) => {
    await page.goto("/explore");
    await page.getByRole("link", { name: /^stay in sri lanka.*home page$/ }).click();
    await expect(page).toHaveURL("/");
  });

  test("the skip link moves focus to the main content", async ({ page }) => {
    await page.goto("/stay");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
  });
});

test.describe("footer", () => {
  test("links reach the inner pages and credits", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await footer.getByRole("link", { name: "Experiences" }).click();
    await expect(page).toHaveURL("/experiences");
    await page.locator("footer").getByRole("link", { name: "Photography & film credits" }).click();
    await expect(page).toHaveURL("/credits");
  });

  test("the external listing opens safely in a new tab", async ({ page }) => {
    await page.goto("/");
    const listing = page.locator("footer").getByRole("link", { name: /Booking\.com listing/ });
    await expect(listing).toHaveAttribute("target", "_blank");
    await expect(listing).toHaveAttribute("rel", /noopener/);
  });
});
