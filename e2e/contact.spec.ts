import { expect, test } from "@playwright/test";

const form = { name: "Anuja Perera", email: "anuja@example.com", message: "We would love to stay for a week in December." };

test.describe("enquiry form", () => {
  test("preselects the interest passed from an experience", async ({ page }) => {
    await page.goto("/contact?interest=yoga");
    await expect(page.getByLabel("Interested in")).toHaveValue("yoga");
  });

  test("explains what is missing without sending anything", async ({ page }) => {
    let sent = false;
    await page.route("**/api/contact", (route) => { sent = true; return route.abort(); });
    await page.goto("/contact");
    await page.getByRole("button", { name: /Send your enquiry/ }).click();
    await expect(page.getByText("Enter your name")).toBeVisible();
    await expect(page.getByText("Enter a valid email address")).toBeVisible();
    await expect(page.getByText("Please add a little more detail")).toBeVisible();
    await expect(page.getByLabel("Name *")).toHaveAttribute("aria-invalid", "true");
    expect(sent).toBe(false);
  });

  test("rejects a departure before the arrival", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Name *").fill(form.name);
    await page.getByLabel("Email *").fill(form.email);
    await page.getByLabel("Message *").fill(form.message);
    await page.getByLabel("Proposed arrival").fill("2026-12-20");
    await page.getByLabel("Proposed departure").fill("2026-12-10");
    await page.getByRole("button", { name: /Send your enquiry/ }).click();
    await expect(page.getByText("End date must follow start date")).toBeVisible();
  });

  test("sends a complete enquiry and confirms it", async ({ page }) => {
    let body: Record<string, unknown> | undefined;
    await page.route("**/api/contact", async (route) => { body = route.request().postDataJSON(); await route.fulfill({ json: { ok: true } }); });
    await page.goto("/contact?interest=food");
    await page.getByLabel("Name *").fill(form.name);
    await page.getByLabel("Email *").fill(form.email);
    await page.getByLabel("Proposed arrival").fill("2026-12-20");
    await page.getByLabel("Proposed departure").fill("2026-12-27");
    await page.getByLabel("Guests").fill("2");
    await page.getByLabel("Message *").fill(form.message);
    await page.getByRole("button", { name: /Send your enquiry/ }).click();
    await expect(page.getByRole("status")).toHaveText(/Your enquiry was sent/);
    expect(body).toMatchObject({ name: form.name, email: form.email, startDate: "2026-12-20", endDate: "2026-12-27", guestCount: 2, interest: "food", message: form.message });
    await expect(page.getByLabel("Name *")).toHaveValue("");
  });

  test("shows the server's message when delivery fails", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({ status: 502, json: { error: "We could not send your enquiry. Please try the external listing link." } }));
    await page.goto("/contact");
    await page.getByLabel("Name *").fill(form.name);
    await page.getByLabel("Email *").fill(form.email);
    await page.getByLabel("Message *").fill(form.message);
    await page.getByRole("button", { name: /Send your enquiry/ }).click();
    await expect(page.getByRole("status")).toHaveText(/could not send your enquiry/);
  });
});

test.describe("enquiry API", () => {
  test("rejects incomplete enquiries", async ({ request, baseURL }) => {
    const response = await request.post("/api/contact", { data: { name: "A" }, headers: { origin: baseURL! } });
    expect(response.status()).toBe(400);
  });

  test("rejects requests from other websites", async ({ request }) => {
    const response = await request.post("/api/contact", { data: form, headers: { origin: "https://unrelated.example" } });
    expect(response.status()).toBe(403);
  });
});
