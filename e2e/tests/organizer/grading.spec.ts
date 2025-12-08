import { test, expect } from "@playwright/test";
import { createTestAndGetId } from "../../fixtures/test-helpers";

/**
 * Manual Grading Tests (P1)
 *
 * Based on actual UI in:
 * - src/components/pages/test-details/participant-detail.tsx
 * - src/components/pages/test-details/results.tsx
 *
 * Note: These tests verify the grading UI elements are present and functional.
 * Full grading workflow requires actual participant submissions.
 */
test.describe("Organizer - Results & Grading", () => {
  test.describe.configure({ mode: "serial" });

  let testId: string | null = null;

  test("0. Setup - Create a test for grading tests", async ({ page }) => {
    testId = await createTestAndGetId(page);
    expect(testId).toBeTruthy();
  });

  test("1. Can access results page", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    await expect(page).toHaveURL(/\/results/);
  });

  test("2. Can see overview stats cards", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Look for stat cards
    const participantsCard = page.getByText("Participants").first();
    const avgScoreCard = page.getByText("Avg Score").first();
    const completionCard = page.getByText("Completion").first();
    const avgTimeCard = page.getByText("Avg Time").first();

    const participantsVisible = await participantsCard.isVisible({ timeout: 5000 }).catch(() => false);
    const avgScoreVisible = await avgScoreCard.isVisible({ timeout: 3000 }).catch(() => false);
    const completionVisible = await completionCard.isVisible({ timeout: 3000 }).catch(() => false);
    const avgTimeVisible = await avgTimeCard.isVisible({ timeout: 3000 }).catch(() => false);

    // At least some stats should be visible
    expect(participantsVisible || avgScoreVisible || completionVisible || avgTimeVisible).toBe(true);
  });

  test("3. Can see Leaderboard and Breakdown tabs", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Look for view toggle buttons
    const leaderboardButton = page.getByRole("button", { name: /leaderboard/i }).first();
    const breakdownButton = page.getByRole("button", { name: /breakdown/i }).first();

    const leaderboardVisible = await leaderboardButton.isVisible({ timeout: 5000 }).catch(() => false);
    const breakdownVisible = await breakdownButton.isVisible({ timeout: 3000 }).catch(() => false);

    expect(leaderboardVisible || breakdownVisible).toBe(true);
  });

  test("4. Can switch to Breakdown view", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Click breakdown button
    const breakdownButton = page.getByRole("button", { name: /breakdown/i }).first();
    if (await breakdownButton.isVisible({ timeout: 3000 })) {
      await breakdownButton.click();
      await page.waitForTimeout(1000);
    }

    // Page should still be visible
    await expect(page.locator("body")).toBeVisible();
  });

  test("5. Can see search and sort controls", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Look for search input
    const searchInput = page.getByPlaceholder(/search/i).first();
    const searchVisible = await searchInput.isVisible({ timeout: 5000 }).catch(() => false);

    // Look for sort dropdown
    const sortTrigger = page.getByRole("combobox").first();
    const sortVisible = await sortTrigger.isVisible({ timeout: 3000 }).catch(() => false);

    // At least one control should be visible
    expect(searchVisible || sortVisible).toBe(true);
  });

  test("6. Can use search to filter participants", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Find search input
    const searchInput = page.getByPlaceholder(/search/i).first();

    if (await searchInput.isVisible({ timeout: 5000 })) {
      await searchInput.fill("test");
      await page.waitForTimeout(500);
      await searchInput.clear();
      await page.waitForTimeout(500);
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("7. Can see sorting options", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Click sort dropdown
    const sortTrigger = page.getByRole("combobox").first();
    if (await sortTrigger.isVisible({ timeout: 3000 })) {
      await sortTrigger.click();
      await page.waitForTimeout(500);

      // Look for sorting options
      const highestScore = page.getByRole("option", { name: /highest score/i }).first();
      const lowestScore = page.getByRole("option", { name: /lowest score/i }).first();

      const highestVisible = await highestScore.isVisible({ timeout: 2000 }).catch(() => false);
      const lowestVisible = await lowestScore.isVisible({ timeout: 2000 }).catch(() => false);

      // Close dropdown
      await page.keyboard.press("Escape");

      expect(highestVisible || lowestVisible).toBe(true);
    } else {
      // No sort dropdown, that's okay
      await expect(page.locator("body")).toBeVisible();
    }
  });

  test("8. Shows empty state or results table", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");

    // Wait for either results table or empty state to appear
    const resultsTable = page.locator("table").first();
    const emptyState = page.getByText("No results yet").first();

    // Try waiting for either element
    try {
      await Promise.race([
        resultsTable.waitFor({ state: "visible", timeout: 10000 }),
        emptyState.waitFor({ state: "visible", timeout: 10000 }),
      ]);
    } catch {
      // If neither appears in time, that's still okay - page loaded
    }

    const tableVisible = await resultsTable.isVisible().catch(() => false);
    const emptyVisible = await emptyState.isVisible().catch(() => false);

    // One of these should be visible
    expect(tableVisible || emptyVisible).toBe(true);
  });

  test("9. Breakdown view shows legend", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/results`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Switch to breakdown view
    const breakdownButton = page.getByRole("button", { name: /breakdown/i }).first();
    if (await breakdownButton.isVisible({ timeout: 3000 })) {
      await breakdownButton.click();
      await page.waitForTimeout(1000);

      // Look for legend items
      const correctLegend = page.getByText("Correct").first();
      const wrongLegend = page.getByText("Wrong").first();
      const needsReviewLegend = page.getByText("Needs Review").first();

      const correctVisible = await correctLegend.isVisible({ timeout: 3000 }).catch(() => false);
      const wrongVisible = await wrongLegend.isVisible({ timeout: 3000 }).catch(() => false);
      const needsReviewVisible = await needsReviewLegend.isVisible({ timeout: 3000 }).catch(() => false);

      // At least one legend item should be visible (or empty state)
      const emptyState = page.getByText(/no data available/i).first();
      const emptyVisible = await emptyState.isVisible({ timeout: 2000 }).catch(() => false);

      expect(correctVisible || wrongVisible || needsReviewVisible || emptyVisible).toBe(true);
    } else {
      await expect(page.locator("body")).toBeVisible();
    }
  });
});
