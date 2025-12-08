import type { Page } from "@playwright/test";

/**
 * Helper to verify and wait for authentication to be ready.
 * Navigates to /app and waits for the dashboard to load (not redirected to login).
 */
async function verifyAndWaitForAuth(page: Page): Promise<boolean> {
  // Navigate directly to /app
  await page.goto("/app", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");

  // Give the app time to initialize auth from localStorage
  await page.waitForTimeout(3000);

  // Check if we stayed on /app (or /app/...) or got redirected to login
  const currentUrl = page.url();
  if (currentUrl.includes("/login")) {
    return false;
  }

  return true;
}

/**
 * Helper to wait for a page to fully hydrate by checking for actual rendered content.
 * This is more reliable than just networkidle for SSR/hydration.
 */
async function waitForPageHydration(
  page: Page,
  selector: string,
  options: { timeout?: number; retries?: number } = {}
): Promise<boolean> {
  const { timeout = 10000, retries = 3 } = options;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Wait for the element to be visible
      await page.locator(selector).first().waitFor({
        state: "visible",
        timeout,
      });
      return true;
    } catch {
      console.log(
        `Hydration check attempt ${attempt}/${retries}: Element "${selector}" not found`
      );
      if (attempt < retries) {
        // Reload page and try again
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      }
    }
  }
  return false;
}

/**
 * Helper to create a new test and return its ID
 */
export async function createTestAndGetId(page: Page): Promise<string | null> {
  await page.goto("/app/tests", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");

  // Wait for actual page content to render (React hydration)
  // The tests page has an h1 with "Tests" text
  const isHydrated = await waitForPageHydration(page, 'h1:has-text("Tests")', {
    timeout: 15000,
    retries: 3,
  });

  if (!isHydrated) {
    console.log("Page failed to hydrate - could not find Tests heading");
    console.log("Current URL:", page.url());
    return null;
  }

  // Now look for the Create Test button
  const createButton = page
    .getByRole("button", { name: /create test/i })
    .first();

  const isCreateVisible = await createButton
    .isVisible({ timeout: 5000 })
    .catch(() => false);
  console.log("Create Test button visible:", isCreateVisible);

  if (!isCreateVisible) {
    console.log("Create Test button not found after hydration");
    const buttons = await page.locator("button").allTextContents();
    console.log("Available buttons:", buttons.slice(0, 10));
    return null;
  }

  await createButton.click();
  await page.waitForTimeout(500);

  // Click "Continue" button in dialog (no name input needed)
  const continueButton = page
    .getByRole("button", { name: /continue/i })
    .first();

  const isContinueVisible = await continueButton
    .isVisible({ timeout: 5000 })
    .catch(() => false);
  console.log("Continue button visible:", isContinueVisible);

  if (isContinueVisible) {
    await continueButton.click();

    // Wait for navigation to test questions page
    try {
      await page.waitForURL(/\/app\/tests\/[a-z0-9]+/i, { timeout: 15000 });
    } catch {
      console.log("Navigation failed, current URL:", page.url());
      return null;
    }
  } else {
    console.log("Continue button not found");
    return null;
  }

  // Extract test ID from URL
  const url = page.url();
  const match = url.match(/\/app\/tests\/([a-z0-9]+)/i);
  console.log("Final URL:", url, "Match:", match);

  return match ? match[1] : null;
}

/**
 * Helper to navigate to an existing test or create one if needed
 */
export async function ensureTestExists(page: Page): Promise<string | null> {
  // First verify we're authenticated and auth is initialized
  const isAuthenticated = await verifyAndWaitForAuth(page);
  if (!isAuthenticated) {
    console.log("Not authenticated - cannot ensureTestExists");
    return null;
  }

  // Now we're authenticated, navigate to tests page
  await page.goto("/app/tests", { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");

  // Wait for actual page content to render (React hydration)
  const isHydrated = await waitForPageHydration(page, 'h1:has-text("Tests")', {
    timeout: 15000,
    retries: 3,
  });

  if (!isHydrated) {
    console.log("Page failed to hydrate in ensureTestExists");
    // Check if we got redirected to login
    if (page.url().includes("/login")) {
      console.log("Redirected to login - auth state may not be applied");
    }
    return null;
  }

  // Wait a bit for data to load after hydration
  await page.waitForTimeout(1000);

  // Check if any test exists in the table
  // Tests are displayed as TableRow with cursor-pointer class
  const testRow = page.locator("tr.cursor-pointer").first();

  if (await testRow.isVisible({ timeout: 5000 }).catch(() => false)) {
    // Click the row to navigate to test
    await testRow.click();
    await page.waitForURL(/\/app\/tests\/[a-z0-9]+/i, { timeout: 10000 });

    // Extract test ID from URL
    const url = page.url();
    const match = url.match(/\/app\/tests\/([a-z0-9]+)/i);
    if (match) {
      return match[1];
    }
  }

  // No test exists, try to create one
  console.log("No existing test found, creating new one...");
  const testId = await createTestAndGetId(page);
  console.log("Created test:", testId);
  return testId;
}

/**
 * Helper to delete a test by ID
 */
export async function deleteTest(page: Page, testId: string): Promise<void> {
  await page.goto(`/app/tests/${testId}`);
  await page.waitForLoadState("networkidle");

  // Find menu button
  const menuButton = page
    .getByRole("button", { name: /more|menu|options/i })
    .or(page.locator("[data-testid='test-menu']"))
    .first();

  if (await menuButton.isVisible({ timeout: 3000 }).catch(() => false)) {
    await menuButton.click();

    const deleteOption = page
      .getByRole("menuitem", { name: /delete/i })
      .or(page.getByText(/delete.*test/i))
      .first();

    if (await deleteOption.isVisible({ timeout: 2000 }).catch(() => false)) {
      await deleteOption.click();

      // Confirm delete
      const confirmButton = page
        .getByRole("button", { name: /delete|confirm|yes/i })
        .first();

      if (await confirmButton.isVisible({ timeout: 3000 }).catch(() => false)) {
        await confirmButton.click();
        await page.waitForLoadState("networkidle");
      }
    }
  }
}
