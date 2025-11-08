import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { calculateAutoScore, calculateIsCorrect } from "../common/autoGrading";

export const start = mutation({
  args: {
    testSectionId: v.id("testSection"),
    password: v.optional(v.string()),
    clientIp: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("Unauthorized");
    }

    // Check Test Section
    const testSection = await ctx.db.get(args.testSectionId);
    if (!testSection) {
      throw new ConvexError("Test section not found");
    }

    const test = await ctx.db.get(testSection.testId);
    if (!test) {
      throw new ConvexError({ message: "Test not found" });
    }

    // ===== TEST AVAILABILITY VALIDATION =====

    // Check if test is scheduled and hasn't started yet
    if (test.scheduledStartAt && Date.now() < test.scheduledStartAt) {
      const startDate = new Date(test.scheduledStartAt).toLocaleString();
      throw new ConvexError({
        message: `This test is scheduled to start at ${startDate}. Please come back at the scheduled time.`
      });
    }

    // Check if test is scheduled and has ended
    if (test.scheduledEndAt && Date.now() > test.scheduledEndAt) {
      throw new ConvexError({
        message: "This test has ended and is no longer accepting responses."
      });
    }

    // Check if test has been stopped by organizer
    if (test.finishedAt) {
      throw new ConvexError({
        message: "This test has been stopped by the organizer and is no longer accepting responses."
      });
    }

    // Check if test is published
    if (!test.isPublished) {
      throw new ConvexError({
        message: "This test is not published yet."
      });
    }

    // ===== ACCESS CONTROL VALIDATION =====

    // Get user email for validation
    const user = await ctx.db.get(userId);
    if (!user || !user.email) {
      throw new ConvexError({ message: "User not found or email missing" });
    }
    const userEmail = user.email;

    // 1. Password Protection (applies to both public and private tests)
    if (test.password && test.password.length > 0) {
      if (!args.password || args.password !== test.password) {
        throw new ConvexError({ message: "Incorrect password" });
      }
    }

    // 2. Private Access - Check Participant Whitelist
    if (test.access === "private") {
      let isAuthorized = false;

      // Check if user is in individual participants
      const individualParticipant = await ctx.db
        .query("testParticipant")
        .withIndex("by_test_id_email", (q) =>
          q.eq("testId", test._id).eq("email", userEmail)
        )
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .first();

      if (individualParticipant) {
        isAuthorized = true;
      } else {
        // Check if user belongs to any authorized groups
        const testGroups = await ctx.db
          .query("testParticipantGroup")
          .withIndex("by_test_id", (q) => q.eq("testId", test._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .collect();

        for (const testGroup of testGroups) {
          const groupMember = await ctx.db
            .query("userGroupMember")
            .withIndex("by_user_group_id", (q) => q.eq("userGroupId", testGroup.userGroupId))
            .filter((q) =>
              q.and(
                q.eq(q.field("email"), userEmail),
                q.lte(q.field("deletedAt"), 0)
              )
            )
            .first();

          if (groupMember) {
            isAuthorized = true;
            break;
          }
        }
      }

      if (!isAuthorized) {
        throw new ConvexError({ message: "You are not authorized to access this test" });
      }
    }

    // 3. Email Domain Restrictions (applies to public tests)
    if (test.allowedEmailDomains && test.allowedEmailDomains.length > 0) {
      const emailDomain = userEmail.split("@")[1];
      if (!test.allowedEmailDomains.includes(emailDomain)) {
        throw new ConvexError({
          message: `Only users with email domains ${test.allowedEmailDomains.join(", ")} can access this test`
        });
      }
    }

    // 4. IP Address Restrictions
    if (test.allowedIpAddresses && test.allowedIpAddresses.length > 0) {
      if (!args.clientIp || !test.allowedIpAddresses.includes(args.clientIp)) {
        throw new ConvexError({ message: "Your IP address is not authorized to access this test" });
      }
    }

    // ===== END ACCESS CONTROL VALIDATION =====

    // If the user has already started the test, return the current test attempt
    const currentTestAttempt = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test_section", (q) =>
        q.eq("participantId", userId).eq("testSectionId", args.testSectionId)
      )
      .first();

    if (currentTestAttempt) {
      return currentTestAttempt;
    }

    // If not, create a new test attempt
    const newTestAttemptId = await ctx.db.insert("testAttempt", {
      participantId: userId,
      startedAt: Date.now(),
      testId: test._id,
      testSectionId: testSection._id,
    });

    const newTestAttempt = await ctx.db.get(newTestAttemptId);

    if (!newTestAttempt) {
      throw new ConvexError("Failed to create test attempt");
    }

    return newTestAttempt;
  },
});

export const getByTestIdAndParticipantId = query({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const testAttempt = await ctx.db
      .query("testAttempt")
      .withIndex("by_participant_test", (q) =>
        q.eq("participantId", userId).eq("testId", args.testId)
      )
      .collect();

    return testAttempt;
  },
});

export const getById = query({
  args: {
    id: v.id("testAttempt"),
  },
  handler: async (ctx, args) => {
    const testAttempt = await ctx.db.get(args.id);
    if (!testAttempt) {
      return null;
    }

    const questions = await ctx.db
      .query("question")
      .withIndex("by_reference_id", (q) =>
        q.eq("referenceId", testAttempt.testSectionId)
      )
      .filter((q) => q.lte(q.field("deletedAt"), 0))
      .collect();

    // Order questions by order and remove the answer from the question options
    const orderedQuestions = questions
      .sort((a, b) => a.order - b.order)
      .map((question) => {
        const options = question.options?.map((option) => {
          return {
            ...option,
            isCorrect: false,
          };
        });
        return {
          ...question,
          options,
        };
      });

    return {
      ...testAttempt,
      questions: orderedQuestions,
    };
  },
});

export const finish = mutation({
  args: {
    id: v.id("testAttempt"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("Unauthorized");
    }

    const testAttempt = await ctx.db.get(args.id);
    if (!testAttempt) {
      throw new ConvexError("Test attempt not found");
    }

    if (testAttempt.participantId !== userId) {
      throw new ConvexError("Unauthorized");
    }

    // Update the test attempt as finished
    await ctx.db.patch(args.id, {
      finishedAt: Date.now(),
    });

    // Automatically calculate scores for completed attempts
    try {
      // Get the test section to know scoring mode
      const testSection = await ctx.db.get(testAttempt.testSectionId);
      if (!testSection) {
        throw new ConvexError({ message: "Test section not found" });
      }

      // Get all questions for this test section
      const questions = await ctx.db
        .query("question")
        .withIndex("by_reference_id", (q) => q.eq("referenceId", testAttempt.testSectionId))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      // Get all answers for this test attempt
      const answers = await ctx.db
        .query("testAttemptAnswer")
        .withIndex("by_attempt", (q) => q.eq("testAttemptId", args.id))
        .filter((q) => q.lte(q.field("deletedAt"), 0))
        .collect();

      // Calculate score for each question and create grade records
      for (const question of questions) {
        const answer = answers.find(a => a.questionId === question._id);
        if (!answer) continue;

        // Calculate auto-score using new scoring logic
        const { autoScore, maxScore, needsReview } = calculateAutoScore(
          question,
          answer,
          testSection
        );

        // Also calculate isCorrect for backward compatibility (will be removed later)
        const isCorrect = calculateIsCorrect(question, answer);

        // Update the answer with correctness (for backward compatibility)
        await ctx.db.patch(answer._id, {
          isCorrect,
        });

        // Check if grade record already exists
        const existingGrade = await ctx.db
          .query("questionGrade")
          .withIndex("by_answer", (q) => q.eq("testAttemptAnswerId", answer._id))
          .filter((q) => q.lte(q.field("deletedAt"), 0))
          .first();

        // Create or update grade record
        const gradeData = {
          questionId: question._id,
          participantId: testAttempt.participantId,
          testAttemptId: answer.testAttemptId,
          testAttemptAnswerId: answer._id,
          testId: answer.testId,
          autoScore,
          manualScore: needsReview ? null : undefined, // Null for questions needing review
          finalScore: autoScore ?? 0, // Use autoScore unless manual score is provided
          maxScore,
          needsReview,
          isOverridden: false,
          gradedAt: Date.now(),
        };

        if (existingGrade) {
          // Update existing grade (only if not manually overridden)
          if (!existingGrade.isOverridden) {
            await ctx.db.patch(existingGrade._id, gradeData);
          }
        } else {
          // Create new grade record
          await ctx.db.insert("questionGrade", gradeData);
        }
      }
    } catch (error) {
      // Log error but don't fail the finish operation
      console.error("Failed to calculate scores:", error);
    }

    return args.id;
  },
});
