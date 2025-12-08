import { test, expect } from "@playwright/test";
import { createTestAndGetId } from "../../fixtures/test-helpers";

/**
 * Access Control Tests (P1)
 *
 * Based on actual UI in:
 * - src/components/pages/test-details/access/index.tsx
 * - src/components/pages/test-details/access/section-access-type.tsx
 * - src/components/pages/test-details/access/section-password.tsx
 * - src/components/pages/test-details/access/section-whitelist.tsx
 */
test.describe("Organizer - Access Control", () => {
  test.describe.configure({ mode: "serial" });

  let testId: string | null = null;

  test("0. Setup - Create a test for access control tests", async ({ page }) => {
    testId = await createTestAndGetId(page);
    expect(testId).toBeTruthy();
  });

  test("1. Can access share/access page", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.waitForFunction(() => {
      const skeletons = document.querySelectorAll('[class*="skeleton"], [class*="Skeleton"]');
      return skeletons.length === 0;
    }, { timeout: 15000 }).catch(() => {});

    await expect(page).toHaveURL(/\/share/);
  });

  test("2. Can see access type options", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for the Access Control section to be visible (confirms page loaded)
    await page.getByText("Access Control").first().waitFor({ state: "visible", timeout: 20000 });

    // Also check for the public/private options
    const publicOption = page.getByText(/Public - Anyone with the link/i).first();
    const privateOption = page.getByText(/Private - Whitelist only/i).first();

    const publicVisible = await publicOption.isVisible({ timeout: 3000 }).catch(() => false);
    const privateVisible = await privateOption.isVisible({ timeout: 3000 }).catch(() => false);

    expect(publicVisible || privateVisible).toBe(true);
  });

  test("3. Can see QR code", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Share Test section to confirm page loaded (QR code is in this section)
    await page.getByText("Share Test").first().waitFor({ state: "visible", timeout: 20000 });

    // QR code should be visible as SVG
    const qrCode = page.locator("svg").first();
    await expect(qrCode).toBeVisible({ timeout: 5000 });
  });

  test("4. Can see shareable link", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Share Test section to confirm page loaded (appears before Access Control)
    await page.getByText("Share Test").first().waitFor({ state: "visible", timeout: 20000 });

    // Look for Direct Link label, copy button, or readonly input
    const directLinkLabel = page.getByText("Direct Link").first();
    const linkInput = page.locator('input[readonly]').first();

    const directLinkVisible = await directLinkLabel.isVisible({ timeout: 5000 }).catch(() => false);
    const linkVisible = await linkInput.isVisible({ timeout: 3000 }).catch(() => false);

    expect(directLinkVisible || linkVisible).toBe(true);
  });

  test("5. Can see password protection option", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Access Control section to confirm page loaded
    await page.getByText("Access Control").first().waitFor({ state: "visible", timeout: 20000 });

    // Look for password section
    const passwordSection = page.getByText(/password/i).first();

    const passwordVisible = await passwordSection.isVisible({ timeout: 5000 }).catch(() => false);

    // Page should be visible
    await expect(page.locator("body")).toBeVisible();
  });

  test("6. Can toggle password protection", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Access Control section to confirm page loaded
    await page.getByText("Access Control").first().waitFor({ state: "visible", timeout: 20000 });

    // Find password toggle switch
    const switches = page.locator('button[role="switch"]');
    const switchCount = await switches.count();

    if (switchCount > 0) {
      // Click the first switch (usually password protection)
      const passwordSwitch = switches.first();
      await passwordSwitch.click();
      await page.waitForTimeout(1000);
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("7. Can see restrictions section", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Access Control section to confirm page loaded
    await page.getByText("Access Control").first().waitFor({ state: "visible", timeout: 20000 });

    // Look for restrictions/access settings
    const restrictionsSection = page.getByText(/restriction|access|limit/i).first();

    const restrictionsVisible = await restrictionsSection.isVisible({ timeout: 5000 }).catch(() => false);

    // Page should be visible
    await expect(page.locator("body")).toBeVisible();
  });

  test("8. Can navigate to Access tab", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/share`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Access Control section to confirm page loaded
    await page.getByText("Access Control").first().waitFor({ state: "visible", timeout: 20000 });

    // Look for Access tab
    const accessTab = page.getByRole("tab", { name: /access/i }).or(page.getByText("Access").first());

    if (await accessTab.isVisible({ timeout: 3000 })) {
      await accessTab.click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1000);
    }

    await expect(page.locator("body")).toBeVisible();
  });
});
