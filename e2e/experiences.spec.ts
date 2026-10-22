import { expect, test } from "@playwright/test";

const sections = [
  { id: "food", chip: "Traditional food", ask: "Ask about food", interest: "food" },
  { id: "yoga", chip: "Yoga", ask: "Ask about yoga", interest: "yoga" },
  { id: "village", chip: "Village life & cycling", ask: "Ask about exploring", interest: "village" },
  { id: "ayurveda", chip: "Ayurveda referral", ask: "Ask about a referral", interest: "ayurveda" },
];

test("the section links jump to each experience", async ({ page }) => {
  await page.goto("/experiences");
  const chips = page.getByRole("navigation", { name: "Experiences on this page" });
  for (const { id, chip } of sections) {
    await chips.getByRole("link", { name: chip, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`section#${id} h2`)).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
  }
});

test("each experience offers an enquiry with its interest preselected", async ({ page }) => {
  await page.goto("/experiences");
  for (const { id, ask, interest } of sections) {
    await expect(page.locator(`section#${id}`).getByRole("link", { name: new RegExp(ask) })).toHaveAttribute("href", `/contact?interest=${interest}`);
  }
  await expect(page.getByText("Contact us for current rates.")).toHaveCount(4);
});

test("the Ayurveda section makes clear the centre is separate", async ({ page }) => {
  await page.goto("/experiences#ayurveda");
  await expect(page.locator("section#ayurveda")).toContainText("separate provider");
});
