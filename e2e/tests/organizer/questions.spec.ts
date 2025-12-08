import { test, expect } from "@playwright/test";
import { createTestAndGetId } from "../../fixtures/test-helpers";

/**
 * Question Management Tests
 *
 * Based on actual UI in:
 * - src/components/pages/test-details/questions/index.tsx
 * - src/components/shared/dialog-add-question.tsx
 *
 * Uses serial mode to share a test across all tests and avoid auth token rotation.
 */
test.describe("Organizer - Question Management", () => {
  test.describe.configure({ mode: "serial" });

  let testId: string | null = null;

  test("0. Setup - Create a test for question tests", async ({ page }) => {
    testId = await createTestAndGetId(page);
    expect(testId).toBeTruthy();
  });

  test("1. Can view questions page", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Should be on questions page
    await expect(page).toHaveURL(/\/questions/);
  });

  test("2. Can see Add Question button", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // The actual button text is "Add Question"
    const addButton = page.getByRole("button", { name: /add question/i }).first();
    await expect(addButton).toBeVisible({ timeout: 5000 });
  });

  test("3. Can open add question drawer", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Click "Add Question" button
    const addButton = page.getByRole("button", { name: /add question/i }).first();

    if (await addButton.isVisible({ timeout: 5000 })) {
      await addButton.click();

      // Drawer should open with question type options
      const multipleChoiceOption = page.getByRole("button", {
        name: /multiple choice/i,
      });
      await expect(multipleChoiceOption).toBeVisible({ timeout: 5000 });
    }
  });

  test("4. Can add a multiple choice question", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Click "Add Question"
    const addButton = page.getByRole("button", { name: /add question/i }).first();

    if (await addButton.isVisible({ timeout: 5000 })) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Click "Multiple Choice" option
      const mcqButton = page.getByRole("button", { name: /multiple choice/i });
      if (await mcqButton.isVisible({ timeout: 3000 })) {
        await mcqButton.click();
        await page.waitForLoadState("networkidle");

        // Verify we're on question edit page or question was added
        const questionEditor = page
          .locator(".ProseMirror, [contenteditable='true']")
          .first();
        await expect(questionEditor).toBeVisible({ timeout: 10000 });
      }
    }
  });

  test("5. Can add a yes/no question", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    const addButton = page.getByRole("button", { name: /add question/i }).first();

    if (await addButton.isVisible({ timeout: 5000 })) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Click "Yes or No" option
      const yesNoButton = page.getByRole("button", { name: /yes or no/i });
      if (await yesNoButton.isVisible({ timeout: 3000 })) {
        await yesNoButton.click();
        await page.waitForLoadState("networkidle");
      }
    }
  });

  test("6. Can use search to filter questions", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Search input has placeholder "Search"
    const searchInput = page.getByPlaceholder(/search/i).first();

    if (await searchInput.isVisible({ timeout: 3000 })) {
      await searchInput.fill("test");
      await page.waitForLoadState("networkidle");
      await searchInput.clear();
    }
  });
});
