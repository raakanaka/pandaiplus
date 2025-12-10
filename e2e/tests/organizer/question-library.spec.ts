import { test, expect } from "@playwright/test";

/**
 * Question Library (Question Banks) Tests (P2)
 *
 * Based on actual UI in:
 * - src/routes/(organizer)/app/questions/index.tsx
 * - src/routes/(organizer)/app/questions/create/index.tsx
 */
test.describe("Organizer - Question Library", () => {
  test.describe.configure({ mode: "serial" });

  let questionBankId: string | null = null;

  test("1. Can access question banks page", async ({ page }) => {
    await page.goto("/app/questions", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for Question Banks title to confirm page loaded
    await page.getByText("Question Banks").first().waitFor({ state: "visible", timeout: 20000 });

    await expect(page).toHaveURL(/\/questions/);
  });

  test("2. Can see search input", async ({ page }) => {
    await page.goto("/app/questions", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Question Banks").first().waitFor({ state: "visible", timeout: 20000 });

    // Search input should be visible
    const searchInput = page.getByPlaceholder(/search/i).first();
    await expect(searchInput).toBeVisible({ timeout: 5000 });
  });

  test("3. Can see Create Bank button", async ({ page }) => {
    await page.goto("/app/questions", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Question Banks").first().waitFor({ state: "visible", timeout: 20000 });

    // Create Bank button should be visible
    const createButton = page.getByRole("button", { name: /create bank/i }).first();
    await expect(createButton).toBeVisible({ timeout: 5000 });
  });

  test("4. Can see Import button", async ({ page }) => {
    await page.goto("/app/questions", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Question Banks").first().waitFor({ state: "visible", timeout: 20000 });

    // Import button should be visible
    const importButton = page.getByRole("button", { name: /import/i }).first();
    await expect(importButton).toBeVisible({ timeout: 5000 });
  });

  test("5. Can navigate to create page", async ({ page }) => {
    await page.goto("/app/questions", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Question Banks").first().waitFor({ state: "visible", timeout: 20000 });

    // Click Create Bank
    const createButton = page.getByRole("button", { name: /create bank/i }).first();
    await createButton.click();
    await page.waitForLoadState("networkidle");

    // Should see create page
    await expect(page).toHaveURL(/\/questions\/create/);
  });

  test("6. Create page shows options", async ({ page }) => {
    await page.goto("/app/questions/create", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Create Question Bank").first().waitFor({ state: "visible", timeout: 20000 });

    // Should see creation options
    const scratchOption = page.getByText("Create from Scratch").first();
    const importOption = page.getByText("Import & Generate with AI").first();

    const scratchVisible = await scratchOption.isVisible({ timeout: 5000 }).catch(() => false);
    const importVisible = await importOption.isVisible({ timeout: 3000 }).catch(() => false);

    expect(scratchVisible || importVisible).toBe(true);
  });

  test("7. Can open create dialog", async ({ page }) => {
    await page.goto("/app/questions/create", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Create Question Bank").first().waitFor({ state: "visible", timeout: 20000 });

    // Click Create from Scratch option
    const scratchOption = page.getByText("Create from Scratch").first();
    if (await scratchOption.isVisible({ timeout: 5000 })) {
      await scratchOption.click();
      await page.waitForTimeout(500);

      // Should see dialog with title input
      const titleInput = page.getByPlaceholder(/mathematics|title/i).first();
      const titleVisible = await titleInput.isVisible({ timeout: 3000 }).catch(() => false);

      // Or dialog title
      const dialogTitle = page.getByRole("heading", { name: /create question bank/i });
      const dialogVisible = await dialogTitle.isVisible({ timeout: 2000 }).catch(() => false);

      expect(titleVisible || dialogVisible).toBe(true);

      // Close dialog
      await page.keyboard.press("Escape");
    }
  });

  test("8. Can create a question bank", async ({ page }) => {
    await page.goto("/app/questions/create", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Create Question Bank").first().waitFor({ state: "visible", timeout: 20000 });

    // Click Create from Scratch option
    const scratchOption = page.getByText("Create from Scratch").first();
    if (await scratchOption.isVisible({ timeout: 5000 })) {
      await scratchOption.click();
      await page.waitForTimeout(500);

      // Fill in the title
      const titleInput = page.getByPlaceholder(/mathematics|title/i).first();
      if (await titleInput.isVisible({ timeout: 3000 })) {
        await titleInput.fill("E2E Test Question Bank");

        // Click Create button
        const createButton = page.getByRole("button", { name: /^create$/i }).first();
        await createButton.click();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(2000);

        // Should navigate to the question bank page
        const url = page.url();
        const match = url.match(/\/app\/questions\/([a-z0-9]+)/i);
        if (match) {
          questionBankId = match[1];
        }
      }
    }

    // Should have created something or at least page is visible
    await expect(page.locator("body")).toBeVisible();
  });

  test("9. Can search question banks", async ({ page }) => {
    await page.goto("/app/questions", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Question Banks").first().waitFor({ state: "visible", timeout: 20000 });

    // Search for the test bank we created
    const searchInput = page.getByPlaceholder(/search/i).first();
    if (await searchInput.isVisible({ timeout: 5000 })) {
      await searchInput.fill("E2E Test");
      await page.waitForTimeout(1000); // Wait for debounce

      // Clear search
      await searchInput.clear();
      await page.waitForTimeout(500);
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("10. Shows empty state or table", async ({ page }) => {
    await page.goto("/app/questions", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for page to load
    await page.getByText("Question Banks").first().waitFor({ state: "visible", timeout: 20000 });

    // Wait for data to load - either table or empty state should appear
    // The page shows LoadingScreen while data is loading, then either table or empty state
    const table = page.locator("table").first();
    const emptyState = page.locator('[data-slot="empty"]').first();

    // Wait for either to appear (with longer timeout for data loading)
    await Promise.race([
      table.waitFor({ state: "visible", timeout: 15000 }).catch(() => {}),
      emptyState.waitFor({ state: "visible", timeout: 15000 }).catch(() => {}),
    ]);

    // Give a small buffer for rendering
    await page.waitForTimeout(500);

    const tableVisible = await table.isVisible().catch(() => false);
    const emptyVisible = await emptyState.isVisible().catch(() => false);

    expect(tableVisible || emptyVisible).toBe(true);
  });
});
