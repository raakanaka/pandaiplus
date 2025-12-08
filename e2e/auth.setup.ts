import { test as setup, expect } from "@playwright/test";

const AUTH_FILE = "e2e/.auth/user.json";

/**
 * Authentication setup for E2E tests.
 *
 * This runs before all tests and saves the authenticated state.
 * Tests can then reuse this state without logging in each time.
 *
 * Required environment variables:
 * - E2E_USER_EMAIL: Test user email
 * - E2E_USER_PASSWORD: Test user password
 */
setup("authenticate", async ({ page }) => {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "E2E_USER_EMAIL and E2E_USER_PASSWORD environment variables are required.\n" +
      "Create a test account in staging and add credentials to .env.local:\n" +
      "E2E_USER_EMAIL=test@example.com\n" +
      "E2E_USER_PASSWORD=your-password"
    );
  }

  // Go to login page with retry logic for SSR race condition
  let lastError: Error | null = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await page.goto("/login", { waitUntil: "domcontentloaded" });
      // Wait for the page to be interactive
      await page.waitForLoadState("networkidle");
      // Check that we can see the form
      await page.getByLabel("Email").waitFor({ state: "visible", timeout: 10000 });
      lastError = null;
      break;
    } catch (error) {
      lastError = error as Error;
      console.log(`Login page load attempt ${attempt}/3 failed, retrying...`);
      await page.waitForTimeout(2000);
    }
  }

  if (lastError) {
    throw lastError;
  }

  // Fill in credentials
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);

  // Submit form
  await page.getByRole("button", { name: "Sign in" }).click();

  // Wait for redirect to /choose (organization selection) or /app
  await expect(page).toHaveURL(/\/(choose|app)/, { timeout: 15000 });

  // Save authenticated state
  await page.context().storageState({ path: AUTH_FILE });
});
