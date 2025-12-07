import { v } from "convex/values";
import { action, internalMutation, internalQuery, internalAction } from "../_generated/server";
import { ConvexError } from "convex/values";
import { internal, components } from "../_generated/api";
import { Agent, createThread as createAgentThread } from "@convex-dev/agent";
import { google } from "@ai-sdk/google";
import type { Id } from "../_generated/dataModel";

// Base instructions for question generation
const baseInstructions = `You are an expert educator creating high-quality exam questions.

IMPORTANT RULES:
1. ALWAYS use the SAME LANGUAGE as the input content (English, Indonesian, Japanese, etc.)
2. Generate the number of questions requested by the user. If no specific number is requested, generate questions based on content depth (maximum 20 questions)
3. Follow the user's explicit request for question type EXACTLY
4. Keep questions clear and focused on testing understanding
5. NEVER use phrases that reference the source material in ANY language, such as:
   - "according to the text", "based on the passage", "in the document"
   - "menurut teks", "berdasarkan bacaan", "dalam dokumen"
   - "as mentioned in", "the text states", "the article says"
   Each question MUST be self-contained with complete context
6. Include all necessary context directly in the question. If asking about a specific concept, define or describe it in the question instead of referencing the source

Output in valid JSON format with this structure:
{
  "title": "A descriptive title (max 40 chars, same language as content)",
  "description": "A concise description of what the questions cover (max 15 words, same language as content)",
  "questions": [...]
}

Examples:
- Content in Indonesian → Generate Indonesian questions
- BAD: "According to the text, what is photosynthesis?"
- GOOD: "What is the process by which plants convert sunlight into energy?"
- BAD: "Menurut teks, apa potensi manusia sebagai Al-Insan?"
- GOOD: "Apa potensi yang dimiliki manusia sebagai Al-Insan dalam Islam?"`;

// Question type specific instructions
const questionTypeInstructions: Record<string, string> = {
  "multiple-choice": `
Generate ONLY "multiple-choice" type questions with exactly 4 options each.
One option must be marked as correct (isCorrect: true), the others as incorrect.

Question format:
{
  "question": "The question text",
  "type": "multiple-choice",
  "options": [
    { "text": "Option A", "isCorrect": false },
    { "text": "Option B", "isCorrect": true },
    { "text": "Option C", "isCorrect": false },
    { "text": "Option D", "isCorrect": false }
  ]
}`,

  "yes-or-no": `
Generate ONLY "yes-or-no" type questions with exactly 2 options: "Yes" and "No".
Mark the correct answer with isCorrect: true.

Question format:
{
  "question": "Is [statement]?",
  "type": "yes-or-no",
  "options": [
    { "text": "Yes", "isCorrect": true },
    { "text": "No", "isCorrect": false }
  ]
}`,

  "text-field": `
Generate ONLY "text-field" type questions. These are open-ended questions where participants type their answer freely.
Do NOT include an options array for this type.

Question format:
{
  "question": "What is [concept]? Explain your answer.",
  "type": "text-field"
}`,

  "fill-the-blank": `
Generate ONLY "fill-the-blank" type questions. Use {{blank:ID}} placeholders in the question text where participants need to fill in answers.
Each blank must have a unique ID (use simple numbers like "1", "2", "3").
For each blank, include a corresponding option with:
- id: matching the blank ID (e.g., "1", "2")
- text: containing the correct answer
- isCorrect: true

Question format:
{
  "question": "The capital of France is {{blank:1}} and it is located on the {{blank:2}} river.",
  "type": "fill-the-blank",
  "options": [
    { "id": "1", "text": "Paris", "isCorrect": true },
    { "id": "2", "text": "Seine", "isCorrect": true }
  ]
}

IMPORTANT for fill-the-blank:
- Keep answers short (1-3 words per blank)
- Make blanks test key concepts or facts
- Avoid blanks that could have multiple valid answers
- Each question should have 1-3 blanks maximum`,
};

// Define the question generator agent
const questionGeneratorAgent = new Agent(components.agent, {
  name: "Question Generator",
  languageModel: google("gemini-2.5-flash"),
  instructions: baseInstructions,
});

// Define the question refiner agent
const questionRefinerAgent = new Agent(components.agent, {
  name: "Question Refiner",
  languageModel: google("gemini-2.5-flash"),
  instructions: `You are an expert educator refining exam questions.

IMPORTANT RULES:
1. Maintain the SAME LANGUAGE as the original questions
2. Follow the user's refinement instructions precisely
3. Keep the same question format unless user requests changes
4. Only include options array if questions are multiple-choice type

Output the complete list of refined questions in the same JSON format:
{
  "title": "Title (same language)",
  "description": "Concise description (max 15 words, same language)",
  "questions": [
    {
      "question": "Question text",
      "type": "multiple-choice" | "yes-or-no" | "text-field",
      "options": [...] // Only if type is "multiple-choice"
    }
  ]
}`,
});

// Main action to start question generation
export const generateQuestions = action({
  args: {
    prompt: v.string(),
    fileUrl: v.optional(v.string()), // R2 CDN URL
    selectedPages: v.optional(v.array(v.number())),
    maxQuestions: v.optional(v.number()),
    questionType: v.optional(v.string()), // "multiple-choice" | "yes-or-no" | "text-field" | "fill-the-blank"
    // Auth context - must be passed from frontend
    userId: v.id("users"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    // Actions can't access auth directly, so we use the passed IDs
    const userId = args.userId;
    const organizationId = args.organizationId;

    // Check usage limit before starting
    const usageCheck = await ctx.runQuery(internal.organizer.billing.checkUsageAllowed, {
      organizationId,
      usageType: "aiQuestionGeneration",
    });

    if (!usageCheck.allowed) {
      throw new ConvexError({
        message: `Monthly AI question generation limit reached (${usageCheck.current}/${usageCheck.limit}). Upgrade your plan for more.`,
        code: "USAGE_LIMIT_EXCEEDED",
        display: "dialog",
        title: "AI Generation Limit Reached",
        action: "Upgrade Plan",
        redirect: "/app/settings?tab=billing",
        usageType: "aiQuestionGeneration",
        current: usageCheck.current,
        limit: usageCheck.limit,
        plan: usageCheck.plan,
      });
    }

    // Increment usage immediately (optimistic)
    await ctx.runMutation(internal.organizer.billing.incrementUsageInternal, {
      organizationId,
      usageType: "aiQuestionGeneration",
    });

    // Create question library first (title and description will be updated after AI generates it)
    const questionLibraryId: Id<"questionLibrary"> = await ctx.runMutation(internal.ai.questionGenerator.createQuestionLibrary, {
      title: "Generating...",
      description: "Generating...",
      organizationId,
      userId,
    });

    // Create AI thread
    const threadId: Id<"aiThreads"> = await ctx.runMutation(internal.ai.questionGenerator.createThread, {
      organizationId,
      userId,
      questionLibraryId,
      initialPrompt: args.prompt,
      fileUrl: args.fileUrl,
      selectedPages: args.selectedPages,
      status: "initializing",
    });

    // Schedule the actual generation to run in background
    await ctx.scheduler.runAfter(0, internal.ai.questionGenerator.generateQuestionsBackground, {
      threadId,
      questionLibraryId,
      prompt: args.prompt,
      fileUrl: args.fileUrl,
      selectedPages: args.selectedPages,
      maxQuestions: args.maxQuestions,
      questionType: args.questionType,
      organizationId,
    });

    // Return immediately so user can navigate to thread view
    return {
      success: true,
      threadId,
      questionLibraryId,
    };
  },
});

// Background action that does the actual AI generation
export const generateQuestionsBackground = internalAction({
  args: {
    threadId: v.id("aiThreads"),
    questionLibraryId: v.id("questionLibrary"),
    prompt: v.string(),
    fileUrl: v.optional(v.string()),
    selectedPages: v.optional(v.array(v.number())),
    maxQuestions: v.optional(v.number()),
    questionType: v.optional(v.string()), // "multiple-choice" | "yes-or-no" | "text-field" | "fill-the-blank"
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    const { threadId, questionLibraryId, organizationId } = args;

    // Update status to generating
    await ctx.runMutation(internal.ai.questionGenerator.updateThreadStatus, {
      threadId,
      status: "generating",
    });

    // Update model info
    await ctx.runMutation(internal.ai.questionGenerator.updateThreadModel, {
      threadId,
      model: "gemini-2.5-flash",
    });

    try {
      // Create an Agent thread for conversation tracking
      const agentThreadId = await createAgentThread(ctx, components.agent);

      // Store the agentThreadId in our tracking table
      await ctx.runMutation(internal.ai.questionGenerator.updateThreadAgentId, {
        threadId,
        agentThreadId,
      });

      // Build message content with PDF if provided
      const maxQuestionsText = args.maxQuestions ? ` Generate exactly ${args.maxQuestions} questions.` : "";
      const questionType = args.questionType || "multiple-choice";
      const typeInstruction = questionTypeInstructions[questionType] || questionTypeInstructions["multiple-choice"];
      const promptText = (args.prompt || "Generate questions from this content.") + maxQuestionsText + "\n\n" + typeInstruction;

      let messageContent: any;
      if (args.fileUrl) {
        // PDF with file attachment format
        messageContent = {
          role: "user" as const,
          content: [
            {
              type: "file" as const,
              data: args.fileUrl,
              mimeType: "application/pdf",
            },
            {
              type: "text" as const,
              text: promptText,
            },
          ],
        };
      } else {
        // Text only
        messageContent = {
          role: "user" as const,
          content: promptText,
        };
      }

      // Generate questions using generateText with proper message format
      const result = await questionGeneratorAgent.generateText(
        ctx,
        { threadId: agentThreadId },
        { messages: [messageContent] }
      );

      const responseText = result.text;

      // Parse the JSON
      const jsonMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/) ||
                        responseText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("AI response did not contain valid JSON");
      }

      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const generatedData = JSON.parse(jsonStr);
      const questions = generatedData.questions;
      const generatedTitle = generatedData.title;
      const generatedDescription = generatedData.description;

      if (!Array.isArray(questions)) {
        throw new Error("AI response did not contain questions array");
      }

      // Update library title
      if (generatedTitle) {
        await ctx.runMutation(internal.ai.questionGenerator.updateQuestionLibraryTitle, {
          questionLibraryId,
          title: generatedTitle.substring(0, 40),
        });
      }

      // Update library description
      if (generatedDescription) {
        await ctx.runMutation(internal.ai.questionGenerator.updateQuestionLibraryDescription, {
          questionLibraryId,
          description: generatedDescription.substring(0, 100), // Keep it short but allow a bit more than 15 words
        });
      }

      // Save all questions immediately
      const totalQuestions = questions.length;
      for (let i = 0; i < questions.length; i++) {
        const questionData = questions[i];
        const questionCount = i + 1;

        await ctx.runMutation(internal.ai.questionGenerator.storeQuestion, {
          questionLibraryId,
          threadId,
          organizationId,
          questionData: {
            question: questionData.question,
            type: questionData.type || "text-field",
            // For fill-the-blank, preserve the AI-generated ID that matches {{blank:ID}}
            // For other types, generate a UUID
            options: questionData.options?.map((opt: any) => ({
              id: opt.id || crypto.randomUUID(),
              text: opt.text,
              isCorrect: opt.isCorrect,
            })) || [],
            pointValue: undefined, // Null by default, organizer can set later
            explanation: undefined,
            difficulty: undefined,
          },
          order: questionCount,
          totalQuestions,
        });
      }

      // Update question library count
      await ctx.runMutation(internal.ai.questionGenerator.updateQuestionLibraryCount, {
        questionLibraryId,
        count: totalQuestions,
      });

      // Store conversation in thread messages
      await ctx.runMutation(internal.ai.questionGenerator.storeThreadMessage, {
        threadId,
        role: "user",
        content: args.prompt,
      });

      await ctx.runMutation(internal.ai.questionGenerator.storeThreadMessage, {
        threadId,
        role: "assistant",
        content: responseText,
      });

      return {
        success: true,
        threadId,
        questionLibraryId,
        generatedCount: totalQuestions,
      };

    } catch (error) {
      console.error("Error generating questions:", error);

      // Update thread status to failed
      await ctx.runMutation(internal.ai.questionGenerator.updateThreadStatus, {
        threadId,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });

      throw new ConvexError({
        message: "Failed to generate questions",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
});

// Refine existing questions
export const refineQuestions = action({
  args: {
    threadId: v.id("aiThreads"),
    instruction: v.string(),
    // Auth context - must be passed from frontend
    userId: v.id("users"),
    organizationId: v.id("organization"),
  },
  handler: async (ctx, args) => {
    // Actions can't access auth directly, passed IDs are validated on frontend

    // Check usage limit before starting
    const usageCheck = await ctx.runQuery(internal.organizer.billing.checkUsageAllowed, {
      organizationId: args.organizationId,
      usageType: "aiQuestionGeneration",
    });

    if (!usageCheck.allowed) {
      throw new ConvexError({
        message: `Monthly AI question generation limit reached (${usageCheck.current}/${usageCheck.limit}). Upgrade your plan for more.`,
        code: "USAGE_LIMIT_EXCEEDED",
        display: "dialog",
        title: "AI Generation Limit Reached",
        action: "Upgrade Plan",
        redirect: "/app/settings?tab=billing",
        usageType: "aiQuestionGeneration",
        current: usageCheck.current,
        limit: usageCheck.limit,
        plan: usageCheck.plan,
      });
    }

    // Get thread
    const thread = await ctx.runQuery(internal.ai.questionGenerator.getThread, {
      threadId: args.threadId,
    });

    if (!thread) {
      throw new ConvexError({ message: "Thread not found" });
    }

    if (!thread.agentThreadId) {
      throw new ConvexError({ message: "Agent thread not found" });
    }

    // Increment usage after validation
    await ctx.runMutation(internal.organizer.billing.incrementUsageInternal, {
      organizationId: args.organizationId,
      usageType: "aiQuestionGeneration",
    });

    // Update status to refining
    await ctx.runMutation(internal.ai.questionGenerator.updateThreadStatus, {
      threadId: args.threadId,
      status: "refining",
    });

    // Get existing questions
    const questions = await ctx.runQuery(internal.ai.questionGenerator.getQuestionsByThread, {
      threadId: args.threadId,
    });

    // Get conversation history
    const messages = await ctx.runQuery(internal.ai.questionGenerator.getThreadMessages, {
      threadId: args.threadId,
    });

    try {
      // Build conversation context
      const conversationContext = messages.map((msg: any) => `${msg.role}: ${msg.content}`).join('\n\n');

      // Build refinement prompt
      const refinementPrompt = `Previous conversation:
${conversationContext}

Current questions: ${JSON.stringify(questions.map((q: any) => ({
        question: q.question,
        type: q.type,
        options: q.options,
        pointValue: q.pointValue,
      })))}

User instruction for refinement: ${args.instruction}

Please provide the refined questions in the same JSON format.`;

      // Generate refined questions
      const result = await questionRefinerAgent.generateText(
        ctx,
        { threadId: thread.agentThreadId },
        { prompt: refinementPrompt }
      );

      const responseText = result.text;
      const jsonMatch = responseText.match(/```(?:json)?\n?([\s\S]*?)\n?```/) ||
                        responseText.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("AI response did not contain valid JSON");
      }

      const jsonStr = jsonMatch[1] || jsonMatch[0];
      const refinedData = JSON.parse(jsonStr);

      // Update title and description if provided
      if (refinedData.title) {
        await ctx.runMutation(internal.ai.questionGenerator.updateQuestionLibraryTitle, {
          questionLibraryId: thread.questionLibraryId!,
          title: refinedData.title.substring(0, 40),
        });
      }

      if (refinedData.description) {
        await ctx.runMutation(internal.ai.questionGenerator.updateQuestionLibraryDescription, {
          questionLibraryId: thread.questionLibraryId!,
          description: refinedData.description.substring(0, 100),
        });
      }

      // Delete old questions (soft delete)
      for (const question of questions) {
        await ctx.runMutation(internal.ai.questionGenerator.deleteQuestion, {
          questionId: question._id,
        });
      }

      // Store refined questions
      let questionCount = 1;
      for (const questionData of refinedData.questions) {
        await ctx.runMutation(internal.ai.questionGenerator.storeQuestion, {
          questionLibraryId: thread.questionLibraryId!,
          threadId: args.threadId,
          organizationId: thread.organizationId,
          questionData: {
            question: questionData.question,
            type: questionData.type || "text-field",
            // For fill-the-blank, preserve the AI-generated ID that matches {{blank:ID}}
            // For other types, generate a UUID
            options: questionData.options?.map((opt: any) => ({
              id: opt.id || crypto.randomUUID(),
              text: opt.text,
              isCorrect: opt.isCorrect,
            })) || [],
            pointValue: undefined, // Null by default, organizer can set later
            explanation: undefined,
            difficulty: undefined,
          },
          order: questionCount,
          totalQuestions: refinedData.questions.length,
        });
        questionCount++;
      }

      // Store conversation in thread
      await ctx.runMutation(internal.ai.questionGenerator.storeThreadMessage, {
        threadId: args.threadId,
        role: "user",
        content: args.instruction,
      });

      await ctx.runMutation(internal.ai.questionGenerator.storeThreadMessage, {
        threadId: args.threadId,
        role: "assistant",
        content: responseText,
      });

      // Update question library count (status will be updated by the last storeQuestion call)
      await ctx.runMutation(internal.ai.questionGenerator.updateQuestionLibraryCount, {
        questionLibraryId: thread.questionLibraryId!,
        count: refinedData.questions.length,
      });

      return { success: true, refinedCount: refinedData.questions.length };

    } catch (error) {
      console.error("Error refining questions:", error);

      await ctx.runMutation(internal.ai.questionGenerator.updateThreadStatus, {
        threadId: args.threadId,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });

      throw new ConvexError({
        message: "Failed to refine questions",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
});

// Internal mutations
export const createQuestionLibrary = internalMutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    organizationId: v.id("organization"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("questionLibrary", {
      title: args.title,
      description: args.description,
      organizationId: args.organizationId,
      createdBy: args.userId,
      questionCount: 0,
      isAiGenerated: true,
    });
  },
});

export const createThread = internalMutation({
  args: {
    organizationId: v.id("organization"),
    userId: v.id("users"),
    questionLibraryId: v.id("questionLibrary"),
    initialPrompt: v.string(),
    fileUrl: v.optional(v.string()),
    selectedPages: v.optional(v.array(v.number())),
    status: v.union(
      v.literal("initializing"),
      v.literal("generating"),
      v.literal("complete"),
      v.literal("failed"),
      v.literal("refining")
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("aiThreads", {
      organizationId: args.organizationId,
      createdBy: args.userId,
      questionLibraryId: args.questionLibraryId,
      initialPrompt: args.initialPrompt,
      fileUrl: args.fileUrl,
      selectedPages: args.selectedPages,
      status: args.status,
      model: "gpt-4o",
      temperature: 0.7,
    });
  },
});

export const updateThreadAgentId = internalMutation({
  args: {
    threadId: v.id("aiThreads"),
    agentThreadId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.threadId, {
      agentThreadId: args.agentThreadId,
    });
  },
});

export const updateThreadModel = internalMutation({
  args: {
    threadId: v.id("aiThreads"),
    model: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.threadId, {
      model: args.model,
    });
  },
});

export const updateThreadStatus = internalMutation({
  args: {
    threadId: v.id("aiThreads"),
    status: v.union(
      v.literal("initializing"),
      v.literal("generating"),
      v.literal("complete"),
      v.literal("failed"),
      v.literal("refining")
    ),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updates: any = { status: args.status };

    if (args.error) {
      updates.error = args.error;
    }

    if (args.status === "complete") {
      updates.completedAt = Date.now();
    }

    await ctx.db.patch(args.threadId, updates);
  },
});

export const updateThreadProgress = internalMutation({
  args: {
    threadId: v.id("aiThreads"),
    progress: v.number(),
    generatedCount: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.threadId, {
      progress: args.progress,
      generatedCount: args.generatedCount,
    });
  },
});

export const storeQuestion = internalMutation({
  args: {
    questionLibraryId: v.id("questionLibrary"),
    threadId: v.id("aiThreads"),
    organizationId: v.id("organization"),
    questionData: v.object({
      question: v.string(),
      type: v.union(
        v.literal("multiple-choice"),
        v.literal("yes-or-no"),
        v.literal("text-field"),
        v.literal("file-upload"),
        v.literal("fill-the-blank"),
        v.literal("audio-response"),
        v.literal("video-response"),
        v.literal("matching-pairs"),
        v.literal("slider-scale"),
        v.literal("likert-scale")
      ),
      options: v.optional(v.array(v.object({
        id: v.string(),
        text: v.string(),
        isCorrect: v.boolean(),
      }))),
      pointValue: v.optional(v.number()),
      explanation: v.optional(v.string()),
      difficulty: v.optional(v.string()),
    }),
    order: v.number(),
    totalQuestions: v.number(),
  },
  handler: async (ctx, args) => {
    // Store in question table
    const questionId = await ctx.db.insert("question", {
      question: args.questionData.question,
      referenceId: args.questionLibraryId as string,
      organizationId: args.organizationId,
      order: args.order,
      type: args.questionData.type,
      pointValue: args.questionData.pointValue,
      options: args.questionData.options,
      allowMultipleAnswers: false,
    });

    // Update progress
    await ctx.db.patch(args.threadId, {
      progress: (args.order / args.totalQuestions) * 100,
      generatedCount: args.order,
    });

    // If this is the last question, mark thread as complete
    if (args.order === args.totalQuestions) {
      await ctx.db.patch(args.threadId, {
        status: "complete",
        completedAt: Date.now(),
      });
    }

    return questionId;
  },
});

export const updateQuestionLibraryCount = internalMutation({
  args: {
    questionLibraryId: v.id("questionLibrary"),
    count: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionLibraryId, {
      questionCount: args.count,
    });
  },
});

export const updateQuestionLibraryTitle = internalMutation({
  args: {
    questionLibraryId: v.id("questionLibrary"),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionLibraryId, {
      title: args.title,
    });
  },
});

export const updateQuestionLibraryDescription = internalMutation({
  args: {
    questionLibraryId: v.id("questionLibrary"),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionLibraryId, {
      description: args.description,
    });
  },
});

export const deleteQuestion = internalMutation({
  args: {
    questionId: v.id("question"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionId, {
      deletedAt: Date.now(),
    });
  },
});

export const storeThreadMessage = internalMutation({
  args: {
    threadId: v.id("aiThreads"),
    role: v.union(v.literal("user"), v.literal("assistant"), v.literal("system")),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("aiThreadMessages", {
      threadId: args.threadId,
      role: args.role,
      content: args.content,
      timestamp: Date.now(),
    });
  },
});

// Internal queries
export const getThread = internalQuery({
  args: {
    threadId: v.id("aiThreads"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.threadId);
  },
});

export const getQuestionsByThread = internalQuery({
  args: {
    threadId: v.id("aiThreads"),
  },
  handler: async (ctx, args) => {
    const thread = await ctx.db.get(args.threadId);
    if (!thread || !thread.questionLibraryId) return [];

    return await ctx.db
      .query("question")
      .withIndex("by_reference_id", (q) => q.eq("referenceId", thread.questionLibraryId as string))
      .filter((q) => q.eq(q.field("deletedAt"), undefined))
      .collect();
  },
});

export const getThreadMessages = internalQuery({
  args: {
    threadId: v.id("aiThreads"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("aiThreadMessages")
      .withIndex("by_thread", (q) => q.eq("threadId", args.threadId))
      .collect();
  },
});