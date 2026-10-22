import { expect, test } from "@playwright/test";

test.skip(({ isMobile }) => !isMobile, "The menu button only appears on small screens");

test("the menu opens, closes with Escape and returns focus", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link", { name: "The stay" })).toBeHidden();

  await toggle.click();
  await expect(page.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");
  await expect(nav.getByRole("link", { name: "The stay" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(nav.getByRole("link", { name: "The stay" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
});

test("choosing a link navigates and closes the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Experiences" }).click();
  await expect(page).toHaveURL("/experiences");
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
});
