import { expect, test } from "@playwright/test";
import { pages, scrollThrough } from "./site";

const enquiry = { name: "Anuja Perera", email: "anuja@example.com", interest: "stay", message: "We would love to stay for a week in December." };

test.describe("security headers", () => {
  for (const { path } of pages) {
    test(`${path} sends the public policy and nothing blocks the page`, async ({ page }) => {
      // Record violations from the first script onwards, including ones the console does not show.
      await page.addInitScript(() => { (window as Window & { violations?: string[] }).violations = []; document.addEventListener("securitypolicyviolation", (event) => (window as Window & { violations?: string[] }).violations?.push(`${event.violatedDirective} ${event.blockedURI}`)); });
      const response = await page.goto(path);
      const headers = response!.headers();
      expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
      expect(headers["content-security-policy"]).toContain("default-src 'self'");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(headers["permissions-policy"]).toContain("camera=()");
      expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
      expect(headers["x-powered-by"]).toBeUndefined();
      await scrollThrough(page);
      await page.waitForLoadState("networkidle");
      expect(await page.evaluate(() => (window as Window & { violations?: string[] }).violations)).toEqual([]);
    });
  }

  test("the studio keeps a policy Sanity can run under and stays out of search", async ({ request }) => {
    const headers = (await request.get("/studio")).headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).not.toContain("default-src");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-robots-tag"]).toBe("noindex, nofollow");
  });
});

test.describe("enquiry endpoint", () => {
  // These requests are rejected before any delivery is attempted, so nothing reaches the email provider.
  test("rejects requests that did not come from the site's form", async ({ request, baseURL }) => {
    expect((await request.post("/api/contact", { data: enquiry })).status()).toBe(403);
    expect((await request.post("/api/contact", { data: enquiry, headers: { origin: "https://unrelated.example" } })).status()).toBe(403);
    expect((await request.post("/api/contact", { data: JSON.stringify(enquiry), headers: { origin: baseURL!, "content-type": "text/plain" } })).status()).toBe(415);
    expect((await request.post("/api/contact", { data: { ...enquiry, message: "x".repeat(20_000) }, headers: { origin: baseURL! } })).status()).toBe(413);
  });
});
