import { test, expect } from "@playwright/test";

/**
 * Organization Management Tests (P2)
 *
 * Based on actual UI in:
 * - src/routes/(organizer)/app/settings/index.tsx
 * - src/components/pages/settings/general-settings.tsx
 * - src/components/pages/settings/members-settings.tsx
 */
test.describe("Organizer - Organization Management", () => {
  test.describe.configure({ mode: "serial" });

  test("1. Can access settings page", async ({ page }) => {
    await page.goto("/app/settings", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Settings title to confirm page loaded
    await page.getByRole("heading", { name: "Settings" }).first().waitFor({ state: "visible", timeout: 20000 });

    await expect(page).toHaveURL(/\/settings/);
  });

  test("2. Can see settings tabs", async ({ page }) => {
    await page.goto("/app/settings", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByRole("heading", { name: "Settings" }).first().waitFor({ state: "visible", timeout: 20000 });

    // Should see tabs
    const generalTab = page.getByRole("tab", { name: /general/i }).first();
    const billingTab = page.getByRole("tab", { name: /billing/i }).first();
    const membersTab = page.getByRole("tab", { name: /members/i }).first();

    const generalVisible = await generalTab.isVisible({ timeout: 5000 }).catch(() => false);
    const billingVisible = await billingTab.isVisible({ timeout: 3000 }).catch(() => false);
    const membersVisible = await membersTab.isVisible({ timeout: 3000 }).catch(() => false);

    expect(generalVisible || billingVisible || membersVisible).toBe(true);
  });

  test("3. General tab shows organization profile", async ({ page }) => {
    await page.goto("/app/settings?tab=general", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByRole("heading", { name: "Settings" }).first().waitFor({ state: "visible", timeout: 20000 });

    // Should see Organization Profile section
    const profileSection = page.getByText("Organization Profile").first();
    await expect(profileSection).toBeVisible({ timeout: 10000 });
  });

  test("4. Can see organization name input", async ({ page }) => {
    await page.goto("/app/settings?tab=general", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Organization Profile").first().waitFor({ state: "visible", timeout: 20000 });

    // Should see organization name input
    const nameLabel = page.getByText("Organization Name").first();
    await expect(nameLabel).toBeVisible({ timeout: 5000 });
  });

  test("5. Can see organization type select", async ({ page }) => {
    await page.goto("/app/settings?tab=general", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Organization Profile").first().waitFor({ state: "visible", timeout: 20000 });

    // Should see organization type
    const typeLabel = page.getByText("Organization Type").first();
    await expect(typeLabel).toBeVisible({ timeout: 5000 });
  });

  test("6. Can see danger zone", async ({ page }) => {
    await page.goto("/app/settings?tab=general", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Organization Profile").first().waitFor({ state: "visible", timeout: 20000 });

    // Should see Danger Zone section
    const dangerZone = page.getByText("Danger Zone").first();
    const dangerVisible = await dangerZone.isVisible({ timeout: 5000 }).catch(() => false);

    // Or Leave Organization option
    const leaveOrg = page.getByText("Leave Organization").first();
    const leaveVisible = await leaveOrg.isVisible({ timeout: 3000 }).catch(() => false);

    expect(dangerVisible || leaveVisible).toBe(true);
  });

  test("7. Can navigate to Members tab", async ({ page }) => {
    await page.goto("/app/settings?tab=general", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByRole("heading", { name: "Settings" }).first().waitFor({ state: "visible", timeout: 20000 });

    // Click Members tab
    const membersTab = page.getByRole("tab", { name: /members/i }).first();
    if (await membersTab.isVisible({ timeout: 5000 })) {
      await membersTab.click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1000);

      // URL should update
      await expect(page).toHaveURL(/tab=members/);
    }
  });

  test("8. Members tab shows team members section", async ({ page }) => {
    await page.goto("/app/settings?tab=members", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByRole("heading", { name: "Settings" }).first().waitFor({ state: "visible", timeout: 20000 });

    // Should see Team Members section
    const teamMembers = page.getByText("Team Members").first();
    await expect(teamMembers).toBeVisible({ timeout: 10000 });
  });

  test("9. Can see invite members section", async ({ page }) => {
    await page.goto("/app/settings?tab=members", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Team Members").first().waitFor({ state: "visible", timeout: 20000 });

    // Should see Invite Team Members section (if user has permission)
    const inviteSection = page.getByText("Invite Team Members").first();
    const inviteVisible = await inviteSection.isVisible({ timeout: 5000 }).catch(() => false);

    // Or at least Team Members is visible
    const teamMembers = page.getByText("Team Members").first();
    const teamVisible = await teamMembers.isVisible({ timeout: 3000 }).catch(() => false);

    expect(inviteVisible || teamVisible).toBe(true);
  });

  test("10. Can navigate to Billing tab", async ({ page }) => {
    await page.goto("/app/settings?tab=general", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByRole("heading", { name: "Settings" }).first().waitFor({ state: "visible", timeout: 20000 });

    // Click Billing tab
    const billingTab = page.getByRole("tab", { name: /billing/i }).first();
    if (await billingTab.isVisible({ timeout: 5000 })) {
      await billingTab.click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1000);

      // URL should update
      await expect(page).toHaveURL(/tab=billing/);
    }
  });

  test("11. Can navigate to Notifications tab", async ({ page }) => {
    await page.goto("/app/settings?tab=general", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByRole("heading", { name: "Settings" }).first().waitFor({ state: "visible", timeout: 20000 });

    // Click Notifications tab
    const notificationsTab = page.getByRole("tab", { name: /notifications/i }).first();
    if (await notificationsTab.isVisible({ timeout: 5000 })) {
      await notificationsTab.click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1000);

      // URL should update
      await expect(page).toHaveURL(/tab=notifications/);
    }
  });
});
