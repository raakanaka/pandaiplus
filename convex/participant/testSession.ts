import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createOrUpdate = mutation({
  args: {
    testId: v.id("test"),
  },
  handler: async (ctx, args) => {  
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("Unauthorized");
    }

    const { testId } = args;
    const currentTestSession = await ctx.db
      .query("testSession")
      .withIndex("by_test_id_participant_id", (q) =>
        q.eq("testId", testId).eq("participantId", userId)
      )
      .first();

    if (currentTestSession) {
      await ctx.db.patch(currentTestSession._id, {
        lastAccessAt: Date.now(),
      });
    } else {
      await ctx.db.insert("testSession", {
        testId,
        participantId: userId,
        lastAccessAt: Date.now(),
        startedAt: Date.now(),
      });
    }
    return currentTestSession;
  },
});

export const isSessionValid = query({
  args: {
    testId: v.id("test")
  },
  handler: async (ctx, args) => {
    const { testId } = args;
    const userId = await getAuthUserId(ctx);

    if (!userId) {
      return "unauthorized";
    }

    const currentTestSession = await ctx.db
      .query("testSession")
      .withIndex("by_test_id_participant_id", (q) =>
        q.eq("testId", testId).eq("participantId", userId)
      )
      .first();

    if (!currentTestSession) {
      return "session_not_found";
    }

    const test = await ctx.db.get(testId);
    if (!test) {
      return "test_not_found";
    }

    // Check if the test is password protected
    if (test.password && test.password.length > 0) {
      return currentTestSession.testPassword === test.password ? "valid" : "incorrect_password";
    }

    return "valid";
  },
});

export const enterPassword = mutation({
  args: {
    testId: v.id("test"),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const { testId, password } = args;
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("Unauthorized");
    }

    const currentTestSession = await ctx.db
      .query("testSession")
      .withIndex("by_test_id_participant_id", (q) =>
        q.eq("testId", testId).eq("participantId", userId)
      )
      .first();

    if (!currentTestSession) {
      throw new ConvexError("Test session not found");
    }

    const test = await ctx.db.get(testId);
    if (!test) {
      throw new ConvexError("Test not found");
    }

    if (test.password && test.password.length > 0) {
      if (test.password !== password) {
        throw new ConvexError("Incorrect password");
      }
      await ctx.db.patch(currentTestSession._id, {
        testPassword: password,
        lastAccessAt: Date.now(),
      });
    }

    return currentTestSession;
  },
});
