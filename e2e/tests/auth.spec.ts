import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test.describe("Login", () => {
    test.use({ storageState: { cookies: [], origins: [] } }); // Clear auth for these tests

    test("can login with email and password", async ({ page }) => {
      const email = process.env.E2E_USER_EMAIL;
      const password = process.env.E2E_USER_PASSWORD;

      if (!email || !password) {
        test.skip();
        return;
      }

      await page.goto("/login");
      await page.waitForLoadState("networkidle");

      // Wait for the form to be interactive
      await page.getByLabel("Email").waitFor({ state: "visible", timeout: 10000 });

      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill(password);
      await page.getByRole("button", { name: "Sign in" }).click();

      // Should redirect to /choose or /app after login
      await expect(page).toHaveURL(/\/(choose|app)/, { timeout: 30000 });
    });

    test("redirects to /choose or /app after successful login", async ({ page }) => {
      const email = process.env.E2E_USER_EMAIL;
      const password = process.env.E2E_USER_PASSWORD;

      if (!email || !password) {
        test.skip();
        return;
      }

      await page.goto("/login");
      await page.waitForLoadState("networkidle");

      // Wait for the form to be interactive
      await page.getByLabel("Email").waitFor({ state: "visible", timeout: 10000 });

      await page.getByLabel("Email").fill(email);
      await page.getByLabel("Password").fill(password);
      await page.getByRole("button", { name: "Sign in" }).click();

      // Wait for redirect with longer timeout
      await expect(page).toHaveURL(/\/(choose|app)/, { timeout: 30000 });
    });

    test("shows error for invalid credentials", async ({ page }) => {
      await page.goto("/login");
      await page.waitForLoadState("networkidle");

      // Wait for the form to be interactive
      await page.getByLabel("Email").waitFor({ state: "visible", timeout: 10000 });

      await page.getByLabel("Email").fill("invalid@example.com");
      await page.getByLabel("Password").fill("wrongpassword");
      await page.getByRole("button", { name: "Sign in" }).click();

      // Wait for the request to complete and error to appear
      // Look for error message in red/destructive text or any error indicator
      const errorElement = page
        .locator(".text-destructive, [class*='error'], [class*='destructive']")
        .first();

      await expect(errorElement).toBeVisible({ timeout: 15000 });

      // Should still be on login page (not redirected)
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe("Protected Routes", () => {
    test.use({ storageState: { cookies: [], origins: [] } }); // Clear auth

    test.beforeEach(async ({ page }) => {
      // Clear localStorage to remove Convex Auth tokens
      await page.goto("/login");
      await page.evaluate(() => localStorage.clear());
    });

    test("redirects unauthenticated users to login", async ({ page }) => {
      // Try to access protected route
      await page.goto("/app");

      // Should redirect to login
      await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    });

    test("redirects from /app/tests when not authenticated", async ({ page }) => {
      await page.goto("/app/tests");

      await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    });

    test("redirects from /app/settings when not authenticated", async ({ page }) => {
      await page.goto("/app/settings");

      await expect(page).toHaveURL(/\/login/, { timeout: 10000 });
    });
  });

  test.describe("Authenticated User", () => {
    // Uses default storageState from config (authenticated)

    test("can access /app when authenticated", async ({ page }) => {
      await page.goto("/app");

      // Should not redirect to login
      await expect(page).not.toHaveURL(/\/login/);

      // Should be on app or a sub-route
      await expect(page).toHaveURL(/\/app|\/choose/);
    });

    test("can access dashboard", async ({ page }) => {
      await page.goto("/app");

      await page.waitForLoadState("networkidle");

      // Should see some dashboard content
      await expect(page.locator("body")).toBeVisible();
    });
  });
});
