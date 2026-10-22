import { expect, test } from "@playwright/test";

test.describe("hero", () => {
  test("plays the muted coast film when motion is allowed", async ({ page }) => {
    await page.goto("/");
    const video = page.locator(".hero-video");
    await expect(video).toHaveJSProperty("muted", true);
    await expect(video).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".hero-poster")).toBeVisible();
  });

  test("keeps the still poster and no film for reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".hero-poster")).toBeVisible();
    await expect(page.locator("video")).toHaveCount(0);
  });

  test("leads to the contact page and experiences", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Enquire about your stay/ }).first()).toHaveAttribute("href", "/contact");
    await expect(page.getByRole("link", { name: /Explore the experiences/ })).toHaveAttribute("href", "/experiences");
  });
});

test("experience cards link to their sections", async ({ page }) => {
  await page.goto("/");
  for (const [name, href] of [["Traditional food", "/experiences#food"], ["Yoga & mindful time", "/experiences#yoga"], ["Village life & cycling", "/experiences#village"]]) {
    await expect(page.locator(".exp-card", { hasText: name })).toHaveAttribute("href", href);
  }
});

test("the decorative ribbon is hidden from screen readers", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".marquee")).toHaveAttribute("aria-hidden", "true");
});

test("the moment selector updates its description and link", async ({ page }) => {
  await page.goto("/");
  const group = page.getByRole("group", { name: "Explore a moment" });
  await group.getByRole("button", { name: "Stillness" }).click();
  await expect(group.getByRole("button", { name: "Stillness" })).toHaveAttribute("aria-pressed", "true");
  await expect(group.getByRole("button", { name: "Flavour" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText(/Space for a slower moment/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Explore this experience/ })).toHaveAttribute("href", "/experiences#yoga");
});
