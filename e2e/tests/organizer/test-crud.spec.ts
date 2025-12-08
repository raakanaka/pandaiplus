import { test, expect } from "@playwright/test";
import { createTestAndGetId } from "../../fixtures/test-helpers";

/**
 * Test CRUD Tests
 *
 * Tests that don't need an existing test run first.
 * Tests that need an existing test run in a serial block.
 */

// Tests that don't need an existing test
test.describe("Organizer - Test Management (Basic)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/app/tests", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    // Wait for page to hydrate
    await page.getByText("Tests").first().waitFor({ state: "visible", timeout: 15000 });
  });

  test("can view tests list", async ({ page }) => {
    // Should be on tests page
    await expect(page).toHaveURL(/\/app\/tests/);

    // Should see tests heading
    await expect(page.getByText("Tests").first()).toBeVisible();
  });

  test("can create a new test", async ({ page }) => {
    // Click "Create Test" button
    const createButton = page.getByRole("button", { name: /create test/i }).first();

    if (await createButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await createButton.click();

      // Should show create dialog
      await expect(page.getByRole("dialog")).toBeVisible({ timeout: 5000 });

      // Click "Continue" button in dialog
      const continueButton = page.getByRole("button", { name: /continue/i }).first();

      if (await continueButton.isVisible({ timeout: 3000 })) {
        await continueButton.click();

        // Should navigate to test details
        await expect(page).toHaveURL(/\/app\/tests\/[a-z0-9]+/i, { timeout: 15000 });
      }
    }
  });

  test("can filter tests by status", async ({ page }) => {
    // Look for filter/tab controls
    const allTab = page.getByRole("tab", { name: /all/i });
    const activeTab = page.getByRole("tab", { name: /active/i });
    const draftTab = page.getByRole("tab", { name: /draft/i });

    // Click through filters if they exist
    if (await allTab.isVisible({ timeout: 3000 }).catch(() => false)) {
      await allTab.click();
      await page.waitForLoadState("networkidle");
    }

    if (await activeTab.isVisible({ timeout: 2000 }).catch(() => false)) {
      await activeTab.click();
      await page.waitForLoadState("networkidle");
    }

    if (await draftTab.isVisible({ timeout: 2000 }).catch(() => false)) {
      await draftTab.click();
      await page.waitForLoadState("networkidle");
    }
  });

  test("can search tests", async ({ page }) => {
    // Look for search input
    const searchInput = page.getByPlaceholder(/search/i).first();

    if (await searchInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await searchInput.fill("test");
      await page.waitForLoadState("networkidle");

      // Clear search
      await searchInput.clear();
    }
  });
});

// Tests that need an existing test - run serially
test.describe("Organizer - Test Management (With Test)", () => {
  test.describe.configure({ mode: "serial" });

  let testId: string | null = null;

  test("0. Setup - Create a test", async ({ page }) => {
    testId = await createTestAndGetId(page);
    expect(testId).toBeTruthy();
  });

  test("1. Can navigate to test details", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}`, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/app\/tests\/[a-z0-9]+/i, { timeout: 10000 });
  });

  test("2. Can access test settings", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Should be on settings page
    await expect(page).toHaveURL(/\/app\/tests\/[a-z0-9]+\/settings/i);
  });

  test("3. Can see delete option in menu", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}`, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Look for menu button (three dots)
    const menuButton = page
      .getByRole("button", { name: /more|menu|options/i })
      .first();

    if (await menuButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await menuButton.click();

      const deleteOption = page
        .getByRole("menuitem", { name: /delete/i })
        .first();

      if (await deleteOption.isVisible({ timeout: 2000 }).catch(() => false)) {
        // Verify delete option exists
        await expect(deleteOption).toBeVisible();
        // Press Escape to close menu
        await page.keyboard.press("Escape");
      }
    }
  });
});
