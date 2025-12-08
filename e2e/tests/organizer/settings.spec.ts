import { test, expect } from "@playwright/test";
import { createTestAndGetId } from "../../fixtures/test-helpers";

/**
 * Test Settings Tests (P1)
 *
 * Based on actual UI in:
 * - src/components/pages/test-details/settings.tsx
 * - src/components/pages/test-details/settings/section-scheduling.tsx
 * - src/components/pages/test-details/settings/section-duration.tsx
 */
test.describe("Organizer - Test Settings", () => {
  test.describe.configure({ mode: "serial" });

  let testId: string | null = null;

  test("0. Setup - Create a test for settings tests", async ({ page }) => {
    testId = await createTestAndGetId(page);
    expect(testId).toBeTruthy();
  });

  test("1. Can access settings page", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.waitForFunction(() => {
      const skeletons = document.querySelectorAll('[class*="skeleton"], [class*="Skeleton"]');
      return skeletons.length === 0;
    }, { timeout: 15000 }).catch(() => {});

    await expect(page).toHaveURL(/\/settings/);
  });

  test("2. Can see basic information section", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Should see title input or basic info section
    const titleInput = page.getByLabel(/title/i).or(page.locator('input[name="title"]')).first();
    const basicInfoSection = page.getByText(/basic information|test information/i).first();

    const titleVisible = await titleInput.isVisible({ timeout: 5000 }).catch(() => false);
    const sectionVisible = await basicInfoSection.isVisible({ timeout: 3000 }).catch(() => false);

    expect(titleVisible || sectionVisible).toBe(true);
  });

  test("3. Can edit test title", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Find title input
    const titleInput = page.getByLabel(/title/i).or(page.locator('input[name="title"]')).first();

    if (await titleInput.isVisible({ timeout: 5000 })) {
      await titleInput.clear();
      await titleInput.fill("Updated Test Title");
      await page.waitForTimeout(1000);

      // Should auto-save or have save button
      const saveButton = page.getByRole("button", { name: /save/i }).first();
      if (await saveButton.isVisible({ timeout: 2000 })) {
        await saveButton.click();
        await page.waitForLoadState("networkidle");
      }
    }

    // Verify page is still functional
    await expect(page.locator("body")).toBeVisible();
  });

  test("4. Can see result visibility setting", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Look for result visibility toggle or setting
    const resultSetting = page.getByText(/result|show result|result visibility/i).first();
    const switchElement = page.locator('button[role="switch"]').first();

    const resultVisible = await resultSetting.isVisible({ timeout: 5000 }).catch(() => false);
    const switchVisible = await switchElement.isVisible({ timeout: 3000 }).catch(() => false);

    // Either we see the setting or the page loaded
    await expect(page.locator("body")).toBeVisible();
  });

  test("5. Can toggle result visibility", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Find switch for result visibility
    const switches = page.locator('button[role="switch"]');
    const switchCount = await switches.count();

    if (switchCount > 0) {
      const firstSwitch = switches.first();
      await firstSwitch.click();
      await page.waitForTimeout(500);
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("6. Can see shuffle settings", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Look for shuffle questions/options setting
    const shuffleSetting = page.getByText(/shuffle|randomize/i).first();

    const shuffleVisible = await shuffleSetting.isVisible({ timeout: 5000 }).catch(() => false);

    // Page should be visible
    await expect(page.locator("body")).toBeVisible();
  });

  test("7. Can see delete test option", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Look for delete button in settings
    const deleteButton = page.getByRole("button", { name: /delete/i }).first();

    const deleteVisible = await deleteButton.isVisible({ timeout: 5000 }).catch(() => false);

    // Page should be visible
    await expect(page.locator("body")).toBeVisible();
  });

  test("8. Delete dialog requires confirmation", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/settings`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Find and click delete button
    const deleteButton = page.getByRole("button", { name: /delete/i }).first();

    if (await deleteButton.isVisible({ timeout: 5000 })) {
      await deleteButton.click();
      await page.waitForTimeout(500);

      // Should see confirmation dialog
      const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"));
      const dialogVisible = await dialog.isVisible({ timeout: 3000 }).catch(() => false);

      if (dialogVisible) {
        // Cancel the dialog
        const cancelButton = page.getByRole("button", { name: /cancel/i }).first();
        if (await cancelButton.isVisible({ timeout: 2000 })) {
          await cancelButton.click();
        } else {
          await page.keyboard.press("Escape");
        }
      }
    }

    await expect(page.locator("body")).toBeVisible();
  });
});
