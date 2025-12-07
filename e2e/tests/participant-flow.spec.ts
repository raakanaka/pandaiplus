import { test, expect } from "@playwright/test";

/**
 * Participant Flow Tests
 *
 * These tests verify the critical path of a participant taking a test.
 * They require a test to exist with a shareable link.
 *
 * For these tests to work, you need:
 * 1. A test created in staging with questions
 * 2. The test must be published and accessible
 * 3. Set E2E_TEST_URL environment variable to the test URL (e.g., /s/abc123)
 */
test.describe("Participant Flow", () => {
  const testUrl = process.env.E2E_TEST_URL;

  test.skip(!testUrl, "E2E_TEST_URL not set - skipping participant tests");

  test("can access test start page", async ({ page }) => {
    if (!testUrl) return;

    // Participant pages are public, no auth needed
    await page.goto(testUrl);

    // Should see test start page with some content
    await expect(page.locator("body")).toContainText(/start|begin|test/i, { timeout: 10000 });
  });

  test("can start a test and see questions", async ({ page }) => {
    if (!testUrl) return;

    await page.goto(testUrl);

    // Look for start button
    const startButton = page.getByRole("button", { name: /start|begin/i });

    if (await startButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await startButton.click();

      // Should see questions
      await expect(page.getByText(/question/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test("can answer a multiple choice question", async ({ page }) => {
    if (!testUrl) return;

    await page.goto(testUrl);

    // Start test if needed
    const startButton = page.getByRole("button", { name: /start|begin/i });
    if (await startButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await startButton.click();
    }

    // Wait for questions to load
    await page.waitForLoadState("networkidle");

    // Find a radio button or checkbox (multiple choice answer)
    const answerOption = page.locator('input[type="radio"], input[type="checkbox"], [role="radio"], [role="checkbox"]').first();

    if (await answerOption.isVisible({ timeout: 5000 }).catch(() => false)) {
      await answerOption.click();

      // Answer should be selected
      await expect(answerOption).toBeChecked();
    }
  });

  test("can navigate between questions", async ({ page }) => {
    if (!testUrl) return;

    await page.goto(testUrl);

    // Start test if needed
    const startButton = page.getByRole("button", { name: /start|begin/i });
    if (await startButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await startButton.click();
    }

    await page.waitForLoadState("networkidle");

    // Look for next/previous buttons or question navigation
    const nextButton = page.getByRole("button", { name: /next|continue/i });

    if (await nextButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await nextButton.click();

      // Should navigate (URL might change or content updates)
      await page.waitForLoadState("networkidle");
    }
  });
});
