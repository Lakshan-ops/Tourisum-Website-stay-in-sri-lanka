import { expect, test } from "@playwright/test";

test("the photo gallery opens, moves with the keyboard and closes", async ({ page }) => {
  await page.goto("/stay");
  await page.getByRole("button", { name: /^View photograph 1:/ }).click();
  const dialog = page.getByRole("dialog", { name: "Accommodation photographs" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("1 / 3")).toBeVisible();
  await expect(dialog.getByRole("button", { name: /Close/ })).toBeFocused();

  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("2 / 3")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByText("3 / 3")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("shows the rate fallback and both enquiry routes", async ({ page }) => {
  await page.goto("/stay");
  await expect(page.getByText("Contact us for current rates.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Enquire about the stay/ })).toHaveAttribute("href", "/contact");
  const listing = page.getByRole("link", { name: /Booking\.com listing/ }).first();
  await expect(listing).toHaveAttribute("target", "_blank");
  await expect(listing).toHaveAttribute("rel", /noopener/);
});

test("shows \"Ask the host\" for practical details that are not yet published", async ({ page }) => {
  await page.goto("/stay");
  const list = page.locator(".facts-list li");
  await expect(list).toHaveCount(6);
  for (const row of await list.all()) await expect(row.locator("strong")).toHaveText("Ask the host");
  await expect(page.locator(".detail-meta strong")).toHaveText(["Ask the host", "Ask the host"]);
});
