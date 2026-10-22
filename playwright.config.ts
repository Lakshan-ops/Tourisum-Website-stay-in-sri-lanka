import { defineConfig, devices } from "@playwright/test";

const port = 3100;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"], ["html", { open: "never" }]],
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  // A production build on its own port, so a running dev server is left alone.
  webServer: {
    command: `npm run build && npm run start -- --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    // Fixed test settings take precedence over .env.local, so tests never reach real Resend or Sanity accounts.
    // The contact form is enabled with a dummy key; browser tests intercept /api/contact before it is called.
    env: {
      NEXT_TELEMETRY_DISABLED: "1",
      NEXT_PUBLIC_SANITY_PROJECT_ID: "",
      NEXT_PUBLIC_SANITY_DATASET: "production",
      NEXT_PUBLIC_SITE_APPROVED: "false",
      CONTACT_FORM_ENABLED: "true",
      RESEND_API_KEY: "re_test_not_a_real_key",
      CONTACT_TO_EMAIL: "host@example.com",
      CONTACT_FROM_EMAIL: "site@example.com",
    },
  },
});
