import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages, scrollThrough } from "./site";

// Reduced motion makes entrance animations finish at once, so contrast is measured on the settled page.
test.use({ reducedMotion: "reduce" });

for (const { path } of pages) {
  test(`${path} has no WCAG 2.1 A or AA violations`, async ({ page }) => {
    await page.goto(path);
    await scrollThrough(page);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const summary = violations.map((violation) => `${violation.id} (${violation.impact}): ${violation.help}\n    ${violation.nodes.slice(0, 4).map((node) => node.target.join(" ")).join("\n    ")}`);
    expect(summary, summary.join("\n")).toEqual([]);
  });
}

test("the private editor is not indexed and explains setup", async ({ page }) => {
  await page.goto("/studio");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("heading", { name: "Connect the editor." })).toBeVisible();
});
