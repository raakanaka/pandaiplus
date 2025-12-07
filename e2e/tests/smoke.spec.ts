import { test, expect } from "@playwright/test";

test.describe("Smoke Tests", () => {
  test("app loads and user is authenticated", async ({ page }) => {
    await page.goto("/app");

    // Should not redirect to login (user is authenticated from setup)
    await expect(page).not.toHaveURL(/\/login/);

    // Should see the dashboard or some authenticated content
    await expect(page.locator("body")).toBeVisible();
  });

  test("can navigate to tests page", async ({ page }) => {
    await page.goto("/app");

    // Look for tests link in navigation or go directly
    await page.goto("/app/tests");

    // Should see tests page content
    await expect(page).toHaveURL(/\/app\/tests/);
  });

  test("can navigate to questions library", async ({ page }) => {
    await page.goto("/app/questions");

    await expect(page).toHaveURL(/\/app\/questions/);
  });

  test("can navigate to settings", async ({ page }) => {
    await page.goto("/app/settings");

    await expect(page).toHaveURL(/\/app\/settings/);
  });
});
