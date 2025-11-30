import { v } from "convex/values";
import { action, mutation, internalQuery } from "../_generated/server";
import { ConvexError } from "convex/values";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { internal } from "../_generated/api";
import { requireAuth } from "../common/permissions";

/**
 * Translate questions to a target language
 * Returns translated questions for preview (doesn't save to DB yet)
 */
export const translateQuestions = action({
  args: {
    questionIds: v.array(v.id("question")),
    targetLanguage: v.string(),
    // Auth context - must be passed from frontend
    userId: v.id("users"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    // Check usage limit before starting
    const usageCheck = await ctx.runQuery(internal.organizer.billing.checkUsageAllowed, {
      organizationId: args.organizationId,
      usageType: "aiTranslation",
    });

    if (!usageCheck.allowed) {
      throw new ConvexError({
        message: `Monthly AI translation limit reached (${usageCheck.current}/${usageCheck.limit}). Upgrade your plan for more.`,
        code: "USAGE_LIMIT_EXCEEDED",
        usageType: "aiTranslation",
        current: usageCheck.current,
        limit: usageCheck.limit,
        plan: usageCheck.plan,
      });
    }

    // Get questions from database
    const questions = await ctx.runQuery(internal.organizer.aiQuestionActions.getQuestionsById, {
      questionIds: args.questionIds,
      organizationId: args.organizationId,
    });

    if (!questions || questions.length === 0) {
      throw new ConvexError({ message: "No questions found" });
    }

    // Increment usage after validation
    await ctx.runMutation(internal.organizer.billing.incrementUsageInternal, {
      organizationId: args.organizationId,
      usageType: "aiTranslation",
    });

    try {
      // Prepare question data for translation
      const questionData = questions.map((q) => ({
        id: q._id,
        question: q.question,
        type: q.type,
        options: q.options,
      }));

      // Build the prompt for translation
      const prompt = `Translate the following questions to ${args.targetLanguage}. Maintain the exact same structure and format. Keep technical terms accurate.

IMPORTANT RULES:
1. Questions are in HTML format - PRESERVE all HTML tags and structure
2. Only translate the TEXT CONTENT within HTML tags, NOT the tags themselves
3. Translate the question text to ${args.targetLanguage}
4. If the question has multiple-choice options, translate ALL options text as well
5. Maintain the same JSON structure
6. Keep the isCorrect values unchanged
7. Keep technical terms and proper nouns accurate
8. Maintain the same question type
9. ALWAYS include the options array in your response, even if it's the same as the input
10. HTML examples:
    - Input: "<p>What is <strong>HTML</strong>?</p>"
    - Output: "<p>Qu'est-ce que <strong>HTML</strong>?</p>" (if translating to French)
    - Keep all tags: <p>, <strong>, <em>, <ul>, <li>, <code>, etc.

Questions to translate:
${JSON.stringify(questionData, null, 2)}

Output format (JSON):
{
  "translations": [
    {
      "id": "question_id",
      "question": "translated question HTML with preserved tags",
      "options": [
        { "id": "opt-1", "text": "translated option HTML with preserved tags", "isCorrect": true/false }
      ]
    }
  ]
}`;

      // Call Google Gemini API
      const model = google("gemini-2.5-flash-lite");
      const result = await generateText({
        model,
        prompt,
        temperature: 0.3, // Lower temperature for more consistent translations
      });

      const responseText = result.text;

      // Parse the JSON response
      const jsonMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/) ||
                        responseText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("AI response did not contain valid JSON");
      }

      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const translatedData = JSON.parse(jsonStr);

      if (!translatedData.translations || !Array.isArray(translatedData.translations)) {
        throw new Error("Invalid translation response format");
      }

      // Return translated questions for preview
      return {
        success: true,
        translations: translatedData.translations,
        targetLanguage: args.targetLanguage,
      };

    } catch (error) {
      console.error("Error translating questions:", error);
      throw new ConvexError({
        message: "Failed to translate questions",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
});

/**
 * Apply translated questions to database (after user confirms)
 */
export const applyTranslations = mutation({
  args: {
    translations: v.array(v.object({
      id: v.id("question"),
      question: v.string(),
      options: v.optional(v.array(v.object({
        id: v.string(),
        text: v.string(),
        isCorrect: v.boolean(),
      }))),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      throw new ConvexError({ message: "No organization selected" });
    }
    const organizationId = user.selectedOrganizationId;

    // Apply each translation
    for (const translation of args.translations) {
      const question = await ctx.db.get(translation.id);

      if (!question) {
        console.warn(`Question ${translation.id} not found, skipping`);
        continue;
      }

      // Verify ownership
      if (question.organizationId !== organizationId) {
        console.warn(`Question ${translation.id} belongs to different org, skipping`);
        continue;
      }

      // Update the question
      await ctx.db.patch(translation.id, {
        question: translation.question,
        options: translation.options || question.options,
      });
    }

    return { success: true, updatedCount: args.translations.length };
  },
});

/**
 * Regenerate options for multiple-choice or yes-or-no questions
 * Returns new options for preview (doesn't save to DB yet)
 */
export const regenerateOptions = action({
  args: {
    questionIds: v.array(v.id("question")),
    // Auth context - must be passed from frontend
    userId: v.id("users"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    // Check usage limit before starting
    const usageCheck = await ctx.runQuery(internal.organizer.billing.checkUsageAllowed, {
      organizationId: args.organizationId,
      usageType: "aiOptions",
    });

    if (!usageCheck.allowed) {
      throw new ConvexError({
        message: `Monthly AI options generation limit reached (${usageCheck.current}/${usageCheck.limit}). Upgrade your plan for more.`,
        code: "USAGE_LIMIT_EXCEEDED",
        usageType: "aiOptions",
        current: usageCheck.current,
        limit: usageCheck.limit,
        plan: usageCheck.plan,
      });
    }

    // Get questions from database
    const questions = await ctx.runQuery(internal.organizer.aiQuestionActions.getQuestionsById, {
      questionIds: args.questionIds,
      organizationId: args.organizationId,
    });

    if (!questions || questions.length === 0) {
      throw new ConvexError({ message: "No questions found" });
    }

    // Filter only multiple-choice and yes-or-no questions
    const eligibleQuestions = questions.filter(
      (q) => q.type === "multiple-choice" || q.type === "yes-or-no"
    );

    if (eligibleQuestions.length === 0) {
      throw new ConvexError({ message: "No multiple-choice or yes-or-no questions found" });
    }

    // Increment usage after validation
    await ctx.runMutation(internal.organizer.billing.incrementUsageInternal, {
      organizationId: args.organizationId,
      usageType: "aiOptions",
    });

    try {
      // Prepare question data for regeneration
      const questionData = eligibleQuestions.map((q) => ({
        id: q._id,
        question: q.question,
        type: q.type,
        currentOptions: q.options,
      }));

      // Build the prompt for regeneration
      const prompt = `Regenerate answer options for the following questions. Create new, diverse, and plausible options while maintaining the correct answer concept.

IMPORTANT RULES:
1. Question text is in HTML format, but OPTIONS are PLAIN TEXT (not HTML)
2. Generate ${eligibleQuestions[0].type === "yes-or-no" ? "2" : "4"} options per question
3. Keep one option as the correct answer (based on the current correct answer's concept)
4. Make incorrect options plausible but clearly wrong
5. Ensure options are distinct and don't overlap
6. Match the difficulty level and style of the original options
7. For yes-or-no questions, only generate "Yes" and "No" options
8. Maintain the same JSON structure
9. ALWAYS mark exactly one option as correct (isCorrect: true)
10. Options should be plain text without any HTML tags

Questions to regenerate options for:
${JSON.stringify(questionData, null, 2)}

Output format (JSON):
{
  "regenerated": [
    {
      "id": "question_id",
      "options": [
        { "id": "opt-1", "text": "plain text option", "isCorrect": false },
        { "id": "opt-2", "text": "plain text option", "isCorrect": true },
        { "id": "opt-3", "text": "plain text option", "isCorrect": false },
        { "id": "opt-4", "text": "plain text option", "isCorrect": false }
      ]
    }
  ]
}`;

      // Call Google Gemini API with the smarter model
      const model = google("gemini-2.5-flash");
      const result = await generateText({
        model,
        prompt,
        temperature: 0.7, // Higher temperature for more creative options
      });

      const responseText = result.text;

      // Parse the JSON response
      const jsonMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/) ||
                        responseText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("AI response did not contain valid JSON");
      }

      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const regeneratedData = JSON.parse(jsonStr);

      if (!regeneratedData.regenerated || !Array.isArray(regeneratedData.regenerated)) {
        throw new Error("Invalid regeneration response format");
      }


      // Return regenerated options for preview
      return {
        success: true,
        regenerated: regeneratedData.regenerated,
      };

    } catch (error) {
      console.error("Error regenerating options:", error);
      throw new ConvexError({
        message: "Failed to regenerate options",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
});

/**
 * Apply regenerated options to database (after user confirms)
 */
export const applyRegeneratedOptions = mutation({
  args: {
    regenerated: v.array(v.object({
      id: v.id("question"),
      options: v.array(v.object({
        id: v.string(),
        text: v.string(),
        isCorrect: v.boolean(),
      })),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      throw new ConvexError({ message: "No organization selected" });
    }
    const organizationId = user.selectedOrganizationId;

    // Apply each regeneration
    for (const regeneration of args.regenerated) {
      const question = await ctx.db.get(regeneration.id);

      if (!question) {
        console.warn(`Question ${regeneration.id} not found, skipping`);
        continue;
      }

      // Verify ownership
      if (question.organizationId !== organizationId) {
        console.warn(`Question ${regeneration.id} belongs to different org, skipping`);
        continue;
      }

      // Update the question options
      await ctx.db.patch(regeneration.id, {
        options: regeneration.options,
      });
    }

    return { success: true, updatedCount: args.regenerated.length };
  },
});

/**
 * Add options to a text-field question (convert to multiple-choice)
 * Returns generated options for preview (doesn't save to DB yet)
 */
export const addOptionsToQuestion = action({
  args: {
    questionId: v.id("question"),
    // Auth context - must be passed from frontend
    userId: v.id("users"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    // Check usage limit before starting
    const usageCheck = await ctx.runQuery(internal.organizer.billing.checkUsageAllowed, {
      organizationId: args.organizationId,
      usageType: "aiOptions",
    });

    if (!usageCheck.allowed) {
      throw new ConvexError({
        message: `Monthly AI options generation limit reached (${usageCheck.current}/${usageCheck.limit}). Upgrade your plan for more.`,
        code: "USAGE_LIMIT_EXCEEDED",
        usageType: "aiOptions",
        current: usageCheck.current,
        limit: usageCheck.limit,
        plan: usageCheck.plan,
      });
    }

    // Get question from database
    const question = await ctx.runQuery(internal.organizer.aiQuestionActions.getQuestionById, {
      questionId: args.questionId,
      organizationId: args.organizationId,
    });

    if (!question) {
      throw new ConvexError({ message: "Question not found" });
    }

    // Verify it's a text-field question
    if (question.type !== "text-field") {
      throw new ConvexError({ message: "Can only add options to text-field questions" });
    }

    // Increment usage after validation
    await ctx.runMutation(internal.organizer.billing.incrementUsageInternal, {
      organizationId: args.organizationId,
      usageType: "aiOptions",
    });

    try {
      // Build the prompt for generating options
      const prompt = `Generate 4 multiple-choice options for this question. The question text is in HTML format, but the options should be PLAIN TEXT (no HTML tags).

Question: ${question.question}

IMPORTANT RULES:
1. Generate exactly 4 options
2. Mark exactly ONE option as correct (isCorrect: true)
3. Make the other 3 options plausible but clearly incorrect (distractors)
4. Ensure options are distinct and don't overlap
5. Match the language of the question
6. Options should be plain text without any HTML tags
7. The correct answer should accurately answer the question
8. Distractors should be related to the topic but incorrect

Output format (JSON):
{
  "options": [
    { "id": "opt-1", "text": "plain text option", "isCorrect": false },
    { "id": "opt-2", "text": "plain text option", "isCorrect": true },
    { "id": "opt-3", "text": "plain text option", "isCorrect": false },
    { "id": "opt-4", "text": "plain text option", "isCorrect": false }
  ]
}`;

      // Call Google Gemini API
      const model = google("gemini-2.5-flash");
      const result = await generateText({
        model,
        prompt,
        temperature: 0.7, // Higher temperature for more creative options
      });

      const responseText = result.text;

      // Parse the JSON response
      const jsonMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/) ||
                        responseText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("AI response did not contain valid JSON");
      }

      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const generatedData = JSON.parse(jsonStr);

      if (!generatedData.options || !Array.isArray(generatedData.options)) {
        throw new Error("Invalid options response format");
      }


      // Return generated options for preview
      return {
        success: true,
        questionId: args.questionId,
        options: generatedData.options,
      };

    } catch (error) {
      console.error("Error adding options:", error);
      throw new ConvexError({
        message: "Failed to generate options",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
});

/**
 * Apply added options to question (after user confirms)
 * Changes question type to multiple-choice and adds options
 */
export const applyAddedOptions = mutation({
  args: {
    questionId: v.id("question"),
    options: v.array(v.object({
      id: v.string(),
      text: v.string(),
      isCorrect: v.boolean(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      throw new ConvexError({ message: "No organization selected" });
    }
    const organizationId = user.selectedOrganizationId;

    const question = await ctx.db.get(args.questionId);

    if (!question) {
      throw new ConvexError({ message: "Question not found" });
    }

    // Verify ownership
    if (question.organizationId !== organizationId) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Verify it's a text-field question
    if (question.type !== "text-field") {
      throw new ConvexError({ message: "Can only add options to text-field questions" });
    }

    // Update the question to multiple-choice with options
    await ctx.db.patch(args.questionId, {
      type: "multiple-choice",
      options: args.options,
    });

    return { success: true };
  },
});

/**
 * Generate more questions based on existing questions in a library
 * Analyzes existing questions and generates similar ones
 */
export const generateMoreQuestions = action({
  args: {
    questionLibraryId: v.id("questionLibrary"),
    count: v.number(),
    includeOptions: v.boolean(),
    // Auth context - must be passed from frontend
    userId: v.id("users"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    // Check usage limit before starting
    const usageCheck = await ctx.runQuery(internal.organizer.billing.checkUsageAllowed, {
      organizationId: args.organizationId,
      usageType: "aiQuestionGeneration",
    });

    if (!usageCheck.allowed) {
      throw new ConvexError({
        message: `Monthly AI question generation limit reached (${usageCheck.current}/${usageCheck.limit}). Upgrade your plan for more.`,
        code: "USAGE_LIMIT_EXCEEDED",
        usageType: "aiQuestionGeneration",
        current: usageCheck.current,
        limit: usageCheck.limit,
        plan: usageCheck.plan,
      });
    }

    // Get existing questions from the library
    const questions = await ctx.runQuery(internal.organizer.aiQuestionActions.getQuestionsByLibrary, {
      questionLibraryId: args.questionLibraryId,
      organizationId: args.organizationId,
    });

    if (!questions || questions.length === 0) {
      throw new ConvexError({ message: "No existing questions found to analyze" });
    }

    // Increment usage after validation
    await ctx.runMutation(internal.organizer.billing.incrementUsageInternal, {
      organizationId: args.organizationId,
      usageType: "aiQuestionGeneration",
    });

    try {
      // Analyze existing questions to understand pattern
      const questionSamples = questions.slice(0, 5).map((q) => ({
        question: q.question,
        type: q.type,
        options: q.options,
      }));

      // Build the prompt for generating similar questions
      const questionTypeInstruction = args.includeOptions
        ? "Generate multiple-choice or yes-or-no questions WITH answer options"
        : "Generate text-field questions WITHOUT answer options";

      const optionsInstruction = args.includeOptions
        ? `      "options": [
        { "id": "opt-1", "text": "plain text option", "isCorrect": false },
        { "id": "opt-2", "text": "plain text option", "isCorrect": true },
        { "id": "opt-3", "text": "plain text option", "isCorrect": false },
        { "id": "opt-4", "text": "plain text option", "isCorrect": false }
      ] // Include for "multiple-choice", omit for "text-field"`
        : `      // NO options field for text-field questions`;

      const prompt = `Analyze these existing questions and generate ${args.count} new, similar questions that match the same topic, style, difficulty, and language.

EXISTING QUESTIONS (for reference):
${JSON.stringify(questionSamples, null, 2)}

IMPORTANT RULES:
1. Generate EXACTLY ${args.count} new questions
2. Match the SAME LANGUAGE as the existing questions
3. Match the same topic and subject matter
4. Match the same difficulty level
5. ${questionTypeInstruction}
6. Questions are in HTML format - maintain HTML structure
7. If generating multiple-choice questions, options should be PLAIN TEXT (no HTML)
8. DO NOT duplicate or copy existing questions - create NEW questions on the same topic
9. Ensure each question tests a different aspect or concept within the topic
10. Maintain consistent quality and clarity

Output format (JSON):
{
  "questions": [
    {
      "question": "New question HTML (same language as existing)",
      "type": ${args.includeOptions ? '"multiple-choice" | "yes-or-no"' : '"text-field"'},
${optionsInstruction}
    }
  ]
}`;

      // Call Google Gemini API
      const model = google("gemini-2.5-flash");
      const result = await generateText({
        model,
        prompt,
        temperature: 0.8, // Higher temperature for more variety
      });

      const responseText = result.text;

      // Parse the JSON response
      const jsonMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/) ||
                        responseText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("AI response did not contain valid JSON");
      }

      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const generatedData = JSON.parse(jsonStr);

      if (!generatedData.questions || !Array.isArray(generatedData.questions)) {
        throw new Error("Invalid response format");
      }


      // Return generated questions for preview
      return {
        success: true,
        questions: generatedData.questions,
        count: generatedData.questions.length,
      };

    } catch (error) {
      console.error("Error generating more questions:", error);
      throw new ConvexError({
        message: "Failed to generate more questions",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
});

/**
 * Add generated questions to the library (after user confirms selection)
 */
export const addGeneratedQuestions = mutation({
  args: {
    questionLibraryId: v.id("questionLibrary"),
    questions: v.array(v.object({
      question: v.string(),
      type: v.union(
        v.literal("multiple-choice"),
        v.literal("yes-or-no"),
        v.literal("text-field")
      ),
      options: v.optional(v.array(v.object({
        id: v.string(),
        text: v.string(),
        isCorrect: v.boolean(),
      }))),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await requireAuth(ctx);
    const user = await ctx.db.get(userId);
    if (!user?.selectedOrganizationId) {
      throw new ConvexError({ message: "No organization selected" });
    }
    const organizationId = user.selectedOrganizationId;

    // Verify library ownership
    const library = await ctx.db.get(args.questionLibraryId);
    if (!library || library.organizationId !== organizationId) {
      throw new ConvexError({ message: "Library not found or unauthorized" });
    }

    // Get current max order
    const existingQuestions = await ctx.db
      .query("question")
      .withIndex("by_reference_id", (q) => q.eq("referenceId", args.questionLibraryId as string))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    const maxOrder = existingQuestions.length > 0
      ? Math.max(...existingQuestions.map(q => q.order))
      : 0;

    // Add each question
    let addedCount = 0;
    for (let i = 0; i < args.questions.length; i++) {
      const questionData = args.questions[i];

      await ctx.db.insert("question", {
        question: questionData.question,
        referenceId: args.questionLibraryId as string,
        organizationId: organizationId,
        order: maxOrder + i + 1,
        type: questionData.type,
        pointValue: undefined,
        options: questionData.options,
        allowMultipleAnswers: false,
      });

      addedCount++;
    }

    // Update library question count
    await ctx.db.patch(args.questionLibraryId, {
      questionCount: library.questionCount + addedCount,
    });

    return { success: true, addedCount };
  },
});

/**
 * Internal query to get questions by library ID with organization check
 */
export const getQuestionsByLibrary = internalQuery({
  args: {
    questionLibraryId: v.id("questionLibrary"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    // Verify library ownership
    const library = await ctx.db.get(args.questionLibraryId);
    if (!library || library.organizationId !== args.organizationId) {
      return [];
    }

    const questions = await ctx.db
      .query("question")
      .withIndex("by_reference_id", (q) => q.eq("referenceId", args.questionLibraryId as string))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();

    return questions.sort((a, b) => a.order - b.order);
  },
});

/**
 * Internal query to get a single question by ID with organization check
 */
export const getQuestionById = internalQuery({
  args: {
    questionId: v.id("question"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const question = await ctx.db.get(args.questionId);

    if (question &&
        question.organizationId === args.organizationId &&
        !question.deletedAt) {
      return question;
    }

    return null;
  },
});

/**
 * Internal query to get questions by IDs with organization check
 */
export const getQuestionsById = internalQuery({
  args: {
    questionIds: v.array(v.id("question")),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const questions = [];

    for (const questionId of args.questionIds) {
      const question = await ctx.db.get(questionId);

      if (question &&
          question.organizationId === args.organizationId &&
          !question.deletedAt) {
        questions.push(question);
      }
    }

    return questions;
  },
});
