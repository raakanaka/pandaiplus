import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx } from "../_generated/server";
import { checkTestOwnership } from "./test";
import type { Id } from "../_generated/dataModel";

export const getByTestId = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const data = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    const sortedData = data.sort((a, b) => a.order - b.order);
    
    const dataWithNumOfQuestions = await Promise.all(sortedData.map(async (e) => {
      const questions = await ctx.db
      .query("question")
      .withIndex("by_reference_id", (q) => q.eq("referenceId", e._id))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

      questions.sort((a, b) => a.order - b.order);

      return {
        ...e,
        questions: questions,
        numOfQuestions: questions.length,
      };
    }));

    return dataWithNumOfQuestions;
  },
});

export const remove = mutation({
  args: {
    sectionId: v.id("testSection"),
  },
  handler: async (ctx, args) => {
    const section = await ctx.db.get(args.sectionId);
    if (!section) {
      throw new ConvexError({ message: "Section not found" });
    }

    if (section.deletedAt) {
      throw new ConvexError({ message: "Section already deleted" });
    }

    await ctx.db.patch(args.sectionId, {
      deletedAt: Date.now(),
      order: 0,
    });

    // update the order of the other sections
    const sections = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", section.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    for (const s of sections) {
      if (s._id === args.sectionId || s.order <= section.order) continue;

      await ctx.db.patch(s._id, {
        order: s.order - 1,
      });
    }
  },
});

export const getById = query({
  args: {
    sectionId: v.id("testSection"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sectionId);
  },
});

export const create = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const { isOwner } = await checkTestOwnership(ctx, args.testId);
    if (!isOwner) {
      throw new ConvexError({ message: "You are not allowed to create a section for this test" });
    }

    const lastSection = await ctx.db
      .query("testSection")
      .withIndex("by_test_id", (q) => q.eq("testId", args.testId))
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    return await ctx.db.insert("testSection", {
      testId: args.testId,
      title: "",
      order: lastSection.length + 1,
    });
  },
});

export const update = mutation({
  args: {
    sectionId: v.id("testSection"),
    data: v.object({
      title: v.string(),
      duration: v.optional(v.number()),
      scoringMode: v.optional(
        v.union(
          v.literal("percentage"),
          v.literal("point-based"),
          v.literal("weighted")
        )
      ),
    }),
  },
  handler: async (ctx, args) => {
    // Get the section first (needed for validation)
    const section = await ctx.db.get(args.sectionId);
    if (!section) {
      throw new ConvexError({ message: "Section not found" });
    }

    // Get the test (needed for multiple validations)
    const test = await ctx.db.get(section.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    // Block scoring mode changes if test has any attempts (active or completed)
    if (args.data.scoringMode !== undefined && args.data.scoringMode !== section.scoringMode) {
      // Check if there are any test attempts for this test
      const existingAttempts = await ctx.db
        .query("testAttempt")
        .withIndex("by_test", (q) => q.eq("testId", section.testId))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .first();

      if (existingAttempts) {
        throw new ConvexError({
          message: "Cannot change scoring mode while test has active or completed attempts. This ensures all participants are graded consistently.",
          code: "SCORING_MODE_LOCKED",
          display: "dialog",
          title: "Scoring Mode Locked",
        });
      }
    }

    // Block duration changes if test has started and has active attempts
    if (args.data.duration !== undefined && args.data.duration !== section.duration) {
      const now = Date.now();
      const testHasStarted = test.isPublished && test.scheduledStartAt && test.scheduledStartAt <= now;

      if (testHasStarted) {
        // Check if there are any test attempts for this section
        const existingAttempts = await ctx.db
          .query("testAttempt")
          .withIndex("by_test", (q) => q.eq("testId", section.testId))
          .filter((q) =>
            q.and(
              q.eq(q.field("testSectionId"), args.sectionId),
              q.lte(q.field("deletedAt"), 0)
            )
          )
          .first();

        if (existingAttempts) {
          throw new ConvexError({
            message: "Cannot change duration - test has started and participants are active. This ensures all participants have a fair and consistent experience.",
            code: "DURATION_LOCKED",
            display: "dialog",
            title: "Duration Locked",
          });
        }
      }
    }

    // Validate duration if provided
    if (args.data.duration !== undefined) {
      if (args.data.duration < 0) {
        throw new ConvexError({ message: "Duration must be a positive number" });
      }

      // If test has a scheduled time window, validate total duration
      if (test.scheduledStartAt && test.scheduledEndAt) {
        const testWindowMinutes = Math.floor((test.scheduledEndAt - test.scheduledStartAt) / (1000 * 60));

        // Get all sections for this test
        const allSections = await ctx.db
          .query("testSection")
          .withIndex("by_test_id", (q) => q.eq("testId", section.testId))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        // Calculate total duration including the update
        const totalDuration = allSections.reduce((sum, s) => {
          if (s._id === args.sectionId) {
            // Use the new duration for the section being updated
            return sum + (args.data.duration || 0);
          }
          return sum + (s.duration || 0);
        }, 0);

        if (totalDuration > testWindowMinutes) {
          throw new ConvexError({
            message: `Cannot update section duration:\n\nTotal section duration: ${totalDuration} min\nTest window: ${testWindowMinutes} min\n\nPlease adjust the duration or test schedule.`
          });
        }
      }
    }

    await ctx.db.patch(args.sectionId, args.data);
  },
});

export const changeOrder = mutation({
  args: {
    sectionIds: v.array(
      v.object({
        sectionId: v.id("testSection"),
        order: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    for (const section of args.sectionIds) {
      await ctx.db.patch(section.sectionId, {
        order: section.order,
      });
    }
  },
});

/**
 * Validation helper: Check if section durations fit within test schedule window
 * Used by both section updates and test schedule updates to ensure consistency
 */
export async function validateSectionDurationsAgainstTestWindow(
  ctx: QueryCtx,
  testId: Id<"test">
): Promise<{ valid: boolean; message?: string; totalSectionDuration?: number; testWindowMinutes?: number }> {
  const test = await ctx.db.get(testId);
  if (!test) {
    return { valid: false, message: "Test not found" };
  }

  // If test doesn't have a scheduled window, no validation needed
  if (!test.scheduledStartAt || !test.scheduledEndAt) {
    return { valid: true };
  }

  const testWindowMinutes = Math.floor((test.scheduledEndAt - test.scheduledStartAt) / (1000 * 60));

  // Get all sections for this test
  const allSections = await ctx.db
    .query("testSection")
    .withIndex("by_test_id", (q) => q.eq("testId", testId))
    .filter((q) => q.lte(q.field("deletedAt"), 0))
    .collect();

  // Calculate total duration of all timed sections
  const totalSectionDuration = allSections.reduce((sum, s) => sum + (s.duration || 0), 0);

  // If no sections have durations, validation passes
  if (totalSectionDuration === 0) {
    return { valid: true };
  }

  // Check if total section duration exceeds test window
  if (totalSectionDuration > testWindowMinutes) {
    return {
      valid: false,
      message: `Total section duration (${totalSectionDuration} min) exceeds test window (${testWindowMinutes} min). Please adjust section durations or extend the test schedule.`,
      totalSectionDuration,
      testWindowMinutes
    };
  }

  return { valid: true, totalSectionDuration, testWindowMinutes };
}
