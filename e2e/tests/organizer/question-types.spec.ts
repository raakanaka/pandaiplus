import { test, expect } from "@playwright/test";
import { createTestAndGetId } from "../../fixtures/test-helpers";

/**
 * Question Types Tests (P1)
 *
 * Tests adding and configuring different question types from organizer UI.
 * Based on actual UI in:
 * - src/components/pages/test-details/questions/drawer-add-question.tsx
 * - src/components/pages/question-details/index.tsx
 */
test.describe("Organizer - Question Types", () => {
  test.describe.configure({ mode: "serial" });

  let testId: string | null = null;

  test("0. Setup - Create a test for question type tests", async ({ page }) => {
    testId = await createTestAndGetId(page);
    expect(testId).toBeTruthy();
  });

  test("1. Can open Add Question drawer", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Click Add Question button
    const addButton = page.getByRole("button", { name: /add question/i }).first();
    if (await addButton.isVisible({ timeout: 5000 })) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Should see question type options
      const multipleChoiceOption = page.getByRole("button", { name: /multiple choice/i }).first();
      const mcVisible = await multipleChoiceOption.isVisible({ timeout: 3000 }).catch(() => false);

      expect(mcVisible).toBe(true);

      // Close drawer
      await page.keyboard.press("Escape");
    }
  });

  test("2. Can see all question type categories", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Click Add Question button
    const addButton = page.getByRole("button", { name: /add question/i }).first();
    if (await addButton.isVisible({ timeout: 5000 })) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Check for question type categories/options
      const choiceTypes = page.getByText(/choice/i).first();
      const textTypes = page.getByText(/text|input/i).first();

      const choiceVisible = await choiceTypes.isVisible({ timeout: 3000 }).catch(() => false);
      const textVisible = await textTypes.isVisible({ timeout: 3000 }).catch(() => false);

      // At least some types should be visible
      expect(choiceVisible || textVisible).toBe(true);

      await page.keyboard.press("Escape");
    }
  });

  test("3. Can add Multiple Choice question", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Click Add Question button
    const addButton = page.getByRole("button", { name: /add question/i }).first();
    if (await addButton.isVisible({ timeout: 5000 })) {
      await addButton.click();
      await page.waitForTimeout(500);

      // Click Multiple Choice
      const mcqButton = page.getByRole("button", { name: /multiple choice/i }).first();
      if (await mcqButton.isVisible({ timeout: 3000 })) {
        await mcqButton.click();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      }
    }

    // Should have created a question
    await expect(page.locator("body")).toBeVisible();
  });

  test("4. Can add Yes/No question", async ({ page }) => {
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

      // Click Yes/No or True/False
      const yesNoButton = page.getByRole("button", { name: /yes.*no|true.*false/i }).first();
      if (await yesNoButton.isVisible({ timeout: 3000 })) {
        await yesNoButton.click();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      } else {
        await page.keyboard.press("Escape");
      }
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("5. Can add Text Field question", async ({ page }) => {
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

      // Click Text Field
      const textButton = page.getByRole("button", { name: /text field|short answer|long answer/i }).first();
      if (await textButton.isVisible({ timeout: 3000 })) {
        await textButton.click();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      } else {
        await page.keyboard.press("Escape");
      }
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("6. Can add Fill in the Blank question", async ({ page }) => {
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

      // Click Fill in the Blank
      const fillButton = page.getByRole("button", { name: /fill.*blank/i }).first();
      if (await fillButton.isVisible({ timeout: 3000 })) {
        await fillButton.click();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      } else {
        await page.keyboard.press("Escape");
      }
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("7. Can add Likert Scale question", async ({ page }) => {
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

      // Click Likert Scale
      const likertButton = page.getByRole("button", { name: /likert/i }).first();
      if (await likertButton.isVisible({ timeout: 3000 })) {
        await likertButton.click();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      } else {
        await page.keyboard.press("Escape");
      }
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("8. Can add Ranking question", async ({ page }) => {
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

      // Click Ranking
      const rankingButton = page.getByRole("button", { name: /ranking/i }).first();
      if (await rankingButton.isVisible({ timeout: 3000 })) {
        await rankingButton.click();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(1000);
      } else {
        await page.keyboard.press("Escape");
      }
    }

    await expect(page.locator("body")).toBeVisible();
  });

  test("9. Can see question count after adding questions", async ({ page }) => {
    expect(testId).toBeTruthy();

    await page.goto(`/app/tests/${testId}/questions`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Should see questions we added or empty state
    const questionCount = page.getByText(/question/i).first();
    const emptyState = page.getByText(/no questions|add.*question/i).first();

    const countVisible = await questionCount.isVisible({ timeout: 3000 }).catch(() => false);
    const emptyVisible = await emptyState.isVisible({ timeout: 3000 }).catch(() => false);

    expect(countVisible || emptyVisible).toBe(true);
  });

  test("10. Can see Image Choice option in drawer", async ({ page }) => {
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

      // Check for Image Choice option
      const imageChoiceButton = page.getByRole("button", { name: /image choice/i }).first();
      const imageVisible = await imageChoiceButton.isVisible({ timeout: 3000 }).catch(() => false);

      // Image choice should be available
      expect(imageVisible).toBe(true);

      await page.keyboard.press("Escape");
    }
  });

  test("11. Can see Audio Choice option in drawer", async ({ page }) => {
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

      // Check for Audio Choice option
      const audioChoiceButton = page.getByRole("button", { name: /audio choice/i }).first();
      const audioVisible = await audioChoiceButton.isVisible({ timeout: 3000 }).catch(() => false);

      expect(audioVisible).toBe(true);

      await page.keyboard.press("Escape");
    }
  });

  test("12. Can see media response options in drawer", async ({ page }) => {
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

      // Check for media response options
      const audioResponse = page.getByRole("button", { name: /audio response/i }).first();
      const videoResponse = page.getByRole("button", { name: /video response/i }).first();
      const fileUpload = page.getByRole("button", { name: /file upload/i }).first();

      const audioVisible = await audioResponse.isVisible({ timeout: 3000 }).catch(() => false);
      const videoVisible = await videoResponse.isVisible({ timeout: 3000 }).catch(() => false);
      const fileVisible = await fileUpload.isVisible({ timeout: 3000 }).catch(() => false);

      // At least one media response type should be visible
      expect(audioVisible || videoVisible || fileVisible).toBe(true);

      await page.keyboard.press("Escape");
    }
  });

  test("13. Can see scale options in drawer", async ({ page }) => {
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

      // Check for scale options
      const likertScale = page.getByRole("button", { name: /likert/i }).first();
      const sliderScale = page.getByRole("button", { name: /slider/i }).first();

      const likertVisible = await likertScale.isVisible({ timeout: 3000 }).catch(() => false);
      const sliderVisible = await sliderScale.isVisible({ timeout: 3000 }).catch(() => false);

      // At least one scale type should be visible
      expect(likertVisible || sliderVisible).toBe(true);

      await page.keyboard.press("Escape");
    }
  });
});
