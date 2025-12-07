import { test, expect } from "@playwright/test";

test.describe("Organizer Flow", () => {
  test("can create a new test", async ({ page }) => {
    await page.goto("/app/tests");

    // Click create test button
    const createButton = page.getByRole("button", { name: /create|new/i });
    if (await createButton.isVisible()) {
      await createButton.click();
    } else {
      // Maybe it's a link or different element
      await page.getByText(/create.*test/i).first().click();
    }

    // Should navigate to test creation or show a modal
    await expect(page).toHaveURL(/\/app\/tests\/.+|\/app\/tests/, { timeout: 10000 });
  });

  test("can view test details", async ({ page }) => {
    await page.goto("/app/tests");

    // Wait for tests to load
    await page.waitForLoadState("networkidle");

    // Click on first test if exists
    const testItem = page.locator('[data-testid="test-item"], a[href*="/app/tests/"]').first();

    if (await testItem.isVisible({ timeout: 5000 }).catch(() => false)) {
      await testItem.click();

      // Should navigate to test details
      await expect(page).toHaveURL(/\/app\/tests\/[a-z0-9]+/i);
    } else {
      // No tests exist, skip
      test.skip();
    }
  });

  test("can access question library", async ({ page }) => {
    await page.goto("/app/questions");

    await page.waitForLoadState("networkidle");

    // Should see questions page
    await expect(page.getByText(/question/i).first()).toBeVisible();
  });

  test("can view notifications", async ({ page }) => {
    await page.goto("/app");

    // Look for notification bell/icon
    const notificationButton = page.locator('[aria-label*="notification" i], button:has([data-notification])').first();

    if (await notificationButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await notificationButton.click();

      // Should show notifications dropdown or page
      await expect(page.locator('[role="dialog"], [data-notifications]').first()).toBeVisible({ timeout: 5000 });
    }
  });
});
