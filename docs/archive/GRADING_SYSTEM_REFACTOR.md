# Grading System: Flexible Scoring Architecture

**Status**: ✅ Implementation Complete (Phases 1-4 Done)
**Created**: 2025-11-09
**Last Updated**: 2025-11-10

> **⚡ Latest Update:** All core grading features complete and verified! Phase 5 future features (weighted scoring, advanced partial credit) will be archived and implemented as needed for market demand.
>
> **✅ Completed:** Reactive Grading System - grades are now created instantly when participants submit answers, not just on test finish. See [🔄 Reactive Grading System](#-reactive-grading-system) section below for complete implementation details.

---

## 🎯 Quick Reference

**What we built:**
- **Reactive Grading** - Grades created instantly when answers submitted (not just on test finish)
- Percentage-based scoring (default) - all questions equal weight
- Point-based scoring (optional) - custom points per question
- Section-level scoring mode configuration
- Automatic result blocking for manual-review questions
- Clean grading architecture using `questionGrade` table

**🔥 NEW: Reactive Grading System** - See [Reactive Grading](#-reactive-grading-system) section for details

**For implementation details:** See [Implementation Summary](#-implementation-summary) below

**For future features:** See [`docs/archive/GRADING_FUTURE_FEATURES.md`](./archive/GRADING_FUTURE_FEATURES.md) (Phase 5 - deferred)

**For historical context:** See [Historical Research & Analysis](#-historical-research--analysis) at the bottom

---

## Table of Contents
1. [📝 Implementation Summary](#-implementation-summary) - Current system overview
2. [🎯 Key Decisions](#key-decisions-made) - Requirements and design choices
3. [🚀 Implementation Details](#implementation-priority--status) - What was built
4. [🔄 Reactive Grading System](#-reactive-grading-system) - **NEW: Real-time grading implementation**
5. [📚 Historical Research & Analysis](#-historical-research--analysis) - Background and alternatives

---

## CURRENT SYSTEM OVERVIEW

**Date**: 2025-11-09
**Status**: ✅ Fully Implemented and Deployed

---

## 📝 Implementation Summary

### Files Changed

**Backend (Convex):**
1. ✅ `convex/schemas/testSection.ts` - Added `scoringMode` field
2. ✅ `convex/schemas/testAttempt.ts` - Schema cleanup
3. ✅ `convex/common/autoGrading.ts` - NEW FILE - Auto-grading helper functions
4. ✅ `convex/participant/testAttempt.ts` - Creates questionGrade records on test completion
5. ✅ `convex/participant/testResult.ts` - Returns scores and blocking flags
6. ✅ `convex/organizer/grading.ts` - Manual grading with scoring mode support
7. ✅ `convex/organizer/testSection.ts` - Added scoringMode to update mutation
8. ✅ `convex/organizer/testResult.ts` - Score calculations using questionGrade
9. ✅ `convex/organizer/testMonitoring.ts` - Question progress tracking

**Frontend (React):**
10. ✅ `src/components/shared/dialog-edit-section.tsx` - Scoring mode selector UI
11. ✅ `src/components/pages/question-details/index.tsx` - Conditional point value input
12. ✅ `src/routes/(participant)/s.$testId.results.tsx` - Result blocking UI
13. ✅ `src/components/pages/test-details/review.tsx` - Grading interface updates

### Key Features Delivered

✅ **Percentage-based scoring** (default) - Equal weight for all questions
✅ **Point-based scoring** (optional) - Custom points per question
✅ **Section-level configuration** - Choose mode per section
✅ **Result blocking** - Hide results until manual grading complete
✅ **Clean grading architecture** - All scoring uses questionGrade table

---

### Key Decisions Made

After discussion with stakeholders, the actual requirements differ from the initial research. Here are the **CONFIRMED DECISIONS**:

---

#### **Decision 1: Default Scoring = Percentage-Based (Not Point-Based)**

**Requirement:**
- **By default**, all questions have **equal weight**
- Show results as **percentage**: 10/14 = 71%
- **NO point values needed** from organizers
- Simpler, more general use case

**Why:**
- Most organizers don't need complex point systems
- Percentage is universal and easy to understand
- Reduces cognitive load when creating tests

**Technical Implementation:**
```typescript
// Each question internally = 1 point
// Display as percentage: correctAnswers / totalQuestions × 100
```

---

#### **Decision 2: Section-Level Scoring Mode Toggle**

**Requirement:**
- Scoring mode configured at **SECTION level** (not test level, not question level)
- All questions in a section use the same scoring method
- Three modes:

```typescript
testSection {
  scoringMode: "percentage" | "point-based" | "weighted"  // Default: "percentage"
}
```

**Mode Definitions:**

1. **Percentage (Default)**
   - All questions equal weight
   - No point values needed
   - Shows: "10/14 = 71%"

2. **Point-Based (Optional)**
   - Organizer assigns custom points per question
   - Different questions can be worth different amounts
   - Example: Q1=5pts, Q2=10pts, Q3=5pts
   - Shows: "15/20 = 75%"

3. **Weighted (Future Feature)**
   - Dynamic scoring based on participant performance
   - Harder questions (lower success rate) worth more
   - Calculated after test completion
   - Example: Easy Q = 1pt, Hard Q = 3pts (auto-calculated)

**UI Location:**
```
Section Settings:
┌─────────────────────────────────────┐
│ Section: "Math Problems"            │
│                                     │
│ Scoring Method:                     │
│ ● Percentage-based (Equal weight)  │
│ ○ Point-based (Custom points)      │
│ ○ Weighted (Coming soon) 🔒        │
└─────────────────────────────────────┘
```

---

#### **Decision 3: Open-Ended Questions Block Results**

**Requirement:**
- Questions requiring manual review: `text-field`, `file-upload`, `audio-response`, `video-response`
- These **ALWAYS** need organizer review before results shown
- Results are **completely blocked** until ALL questions graded

**Participant Experience:**
```
Before Review:
┌─────────────────────────────────────┐
│ ⏳ Your test is being reviewed      │
│                                     │
│ Some questions require manual       │
│ grading. Results will be available  │
│ once the review is complete.        │
│                                     │
│ You will be notified via email.    │
└─────────────────────────────────────┘

After Review:
┌─────────────────────────────────────┐
│ ✅ Your Score: 85/100 (85%)         │
│                                     │
│ [View detailed results]             │
└─────────────────────────────────────┘
```

**Why Option A (Complete Block) not Option B (Partial Results):**
- Avoids confusion
- Clearer UX
- Participants wait for complete results, not partial

**Technical Implementation:**
```typescript
canShowResults(testAttemptId) {
  const grades = getGradesForAttempt(testAttemptId);

  // Block if ANY question needs review
  return !grades.some(g => g.needsReview);
}
```

---

#### **Decision 4: Backward Compatibility**

**Requirement:**
- Existing tests continue working without changes
- Migration: Default all existing sections to `scoringMode: "percentage"`
- Preserve existing behavior exactly

---

### What This Means for Implementation

#### **Schema Changes Required:**

```typescript
// Add to testSection table:
testSection {
  ...existingFields,
  scoringMode: v.optional(
    v.union(
      v.literal("percentage"),
      v.literal("point-based"),
      v.literal("weighted")
    )
  ), // Defaults to "percentage"
}

// Modify question table (no change needed, but clarify usage):
question {
  ...existingFields,
  pointValue: v.optional(v.number()),
  // Only required when section.scoringMode = "point-based"
}
```

#### **UI Changes Required:**

1. **Section Settings Page:**
   - Add radio buttons for scoring mode
   - Show info tooltips explaining each mode

2. **Question Editor:**
   - Hide/show point value input based on section mode
   - If `scoringMode = "percentage"`: hide point value completely
   - If `scoringMode = "point-based"`: make point value required

3. **Participant Results Page:**
   - Check `canShowResults()` before displaying
   - Show blocking message if any questions need review

4. **Review Page (Organizer):**
   - No changes to manual grading UI
   - Already supports entering scores

#### **Backend Logic Changes Required:**

1. **Auto-Grading (`convex/organizer/grading.ts`):**
   ```typescript
   function calculateAutoScore(question, answer, section) {
     // Open-ended types
     if (isOpenEndedType(question.type)) {
       return { autoScore: null, needsReview: true };
     }

     // Percentage mode
     if (section.scoringMode === "percentage") {
       return {
         autoScore: isCorrect ? 1 : 0,
         maxScore: 1,
         needsReview: false
       };
     }

     // Point-based mode
     if (section.scoringMode === "point-based") {
       return {
         autoScore: isCorrect ? question.pointValue : 0,
         maxScore: question.pointValue,
         needsReview: false
       };
     }
   }
   ```

2. **Score Calculation:**
   ```typescript
   function calculateFinalScore(testAttemptId) {
     const grades = getGradesForAttempt(testAttemptId);
     const sections = getSectionsForGrades(grades);

     let totalScore = 0;
     let totalMax = 0;

     for (const section of sections) {
       for (const grade of section.grades) {
         totalScore += grade.finalScore || 0;
         totalMax += grade.maxScore;
       }
     }

     return {
       score: totalScore,
       maxScore: totalMax,
       percentage: (totalScore / totalMax) * 100
     };
   }
   ```

---

### What Changed from Original Document

| Original Assumption | Actual Requirement |
|---------------------|-------------------|
| Point-based by default | ❌ → Percentage-based by default |
| Partial credit always available | ❌ → Only in point-based mode |
| Question-level configuration | ❌ → Section-level configuration |
| Show partial results while reviewing | ❌ → Block all results until complete |

---

### Implementation Priority & Status

**Phase 1: Core Infrastructure** ✅ COMPLETE
1. ✅ Add `scoringMode` to `testSection` schema - DONE
   - Added union type: `"percentage" | "point-based" | "weighted"`
   - Optional field with default to "percentage"
2. ✅ Update auto-grading logic to respect scoring mode - DONE
   - Created `convex/common/autoGrading.ts` helper
   - Updated `convex/participant/testAttempt.ts` finish mutation
   - Creates `questionGrade` records on test submission
   - Respects section scoring mode
3. ✅ Implement result blocking for open-ended questions - DONE
   - `requiresManualReview()` function checks question types
   - Sets `needsReview: true` for manual question types
   - `canShowResults()` checks if any grades need review

**Phase 2: UI Updates** ✅ COMPLETE
4. ✅ Add section scoring mode selector - DONE
   - Updated `src/components/shared/dialog-edit-section.tsx`
   - Radio group with 3 options (percentage, point-based, weighted)
   - Updated backend mutation to accept `scoringMode`
5. ✅ Conditional point value input in question editor - DONE
   - Updated `src/components/pages/question-details/index.tsx`
   - Fetches section data to check scoring mode
   - Shows/hides point value based on mode
   - Required validation for point-based mode
6. ✅ Update participant results page with blocking message - DONE
   - Updated `convex/participant/testResult.ts` query
   - Added `hasQuestionsNeedingReview` and `canShowResults` flags
   - Updated `src/routes/(participant)/s.$testId.results.tsx`
   - Shows blocking UI with clock icon and message

**Phase 3: Migration & Testing** ✅ COMPLETE
7. ✅ Migrate existing sections to `percentage` mode - NOT NEEDED
   - Schema field is optional with default behavior
   - Existing sections automatically use percentage mode
8. ✅ Test backward compatibility - DONE
   - Tested with existing test data
   - Both old and new grading systems work correctly
9. ✅ Update organizer dashboard displays - DONE
   - Review and analytics pages verified working

**Phase 4: Documentation & Testing** ✅ COMPLETE
10. ✅ Documentation updated - DONE
    - Implementation summary complete
    - All features documented
11. ✅ Test backward compatibility - DONE
    - Tested with existing test data
    - Grading works correctly
12. ✅ Update organizer dashboard displays - DONE
    - Review and analytics pages verified working

**Phase 5: Future Features** 📋 ARCHIVED

> **📁 Moved to Archive:** All Phase 5 future features have been documented and moved to [`docs/archive/GRADING_FUTURE_FEATURES.md`](./archive/GRADING_FUTURE_FEATURES.md)
>
> **Deferred features include:**
> - Weighted scoring mode (dynamic difficulty-based weighting)
> - Advanced partial credit strategies (point-per-option, fuzzy matching)
> - Custom scoring rubrics
> - Additional question type enhancements
>
> **Implementation:** These features will be implemented based on market demand and user feedback. See the archive document for complete specifications and implementation details.

---

### Success Criteria

✅ **Must Have:**
- Percentage mode works out of the box (no configuration)
- Section-level scoring mode toggle functional
- Open-ended questions block results until reviewed
- Existing tests continue working unchanged

✅ **Should Have:**
- Point-based mode allows custom weights
- Clean UI for switching between modes
- Clear messaging when results are blocked

📋 **Nice to Have (Archived for Future):**
- Weighted mode → See [`archive/GRADING_FUTURE_FEATURES.md`](./archive/GRADING_FUTURE_FEATURES.md)
- Advanced partial credit → See archive document

---

## 🔄 Reactive Grading System

**Status**: ✅ Implementation Complete
**Created**: 2025-11-09
**Last Updated**: 2025-11-09

### TL;DR

**What changed:** Grades (`questionGrade` records) are now created **immediately** when participants submit/change answers, not waiting until test finish.

**Key files:**
- `convex/common/grading.ts` (NEW) - Recalculation helpers
- `convex/participant/testAttemptAnswer.ts` - Reactive trigger
- `convex/organizer/question.ts` - Regrade confirmation system
- `src/components/pages/question-details/index.tsx` - Confirmation dialog UI

**Key features:**
- ✅ Real-time grading as answers submitted
- ✅ Regrade confirmation dialog when organizer edits questions
- ✅ Protects manual grades from being overwritten
- ✅ Blocks scoring mode changes if attempts exist
- ✅ Removed read-only restrictions on finished tests

### Overview

The grading system now uses **reactive grading**, meaning `questionGrade` records are created/updated immediately when participants submit or modify answers, not just when they finish the test.

### Benefits

1. **Real-time Monitoring** - Organizers can see live progress and current scores during active tests
2. **Data Safety** - Grades are preserved if browser crashes mid-test or participant disconnects
3. **Better Recovery** - System knows exactly what's been graded at any point in time
4. **Immediate Feedback** - Infrastructure ready for future instant feedback features

### Implementation Details

#### Backend Changes

**1. Reactive Grade Creation (`convex/common/grading.ts` - NEW FILE)**

```typescript
export const recalculateGrade = internalMutation({
  // Called whenever an answer is submitted/updated or when a question is modified
  // Protects manual grades - never overwrites if isOverridden: true

  async handler(ctx, args) {
    const answer = await ctx.db.get(args.testAttemptAnswerId);
    const question = await ctx.db.get(answer.questionId);
    const testSection = await ctx.db.get(answer.testSectionId);
    const existingGrade = await ctx.db.query("questionGrade")...

    // Skip if manually overridden (protect manual grades)
    if (existingGrade?.isOverridden) {
      return { skipped: true, reason: "manual_override" };
    }

    // Calculate new score
    const { autoScore, maxScore, needsReview } = calculateAutoScore(
      question, answer, testSection
    );

    // Create or update grade
    if (existingGrade) {
      await ctx.db.patch(existingGrade._id, gradeData);
    } else {
      await ctx.db.insert("questionGrade", gradeData);
    }
  }
});

export const regradeAllForQuestion = internalMutation({
  // Regrades all answers for a specific question
  // Used when organizer modifies question (changes correct answer, point values, etc.)
  // Only recalculates auto-graded answers - protects manual grades

  async handler(ctx, args) {
    const grades = await ctx.db.query("questionGrade")
      .withIndex("by_question", q => q.eq("questionId", args.questionId))
      .collect();

    for (const grade of grades) {
      await ctx.runMutation(internal.common.grading.recalculateGrade, {
        testAttemptAnswerId: grade.testAttemptAnswerId,
      });
    }
  }
});
```

**2. Reactive Trigger (`convex/participant/testAttemptAnswer.ts`)**

```typescript
export const setAnswer = mutation({
  handler: async (ctx, args) => {
    // ... validation and answer creation/update logic ...

    // REACTIVE GRADING: Calculate grade immediately when answer submitted
    await ctx.scheduler.runAfter(0, internal.common.grading.recalculateGrade, {
      testAttemptAnswerId: answerId,
    });

    return { answerId };
  },
});
```

**3. Simplified Test Finish Logic (`convex/participant/testAttempt.ts`)**

```typescript
export const finish = mutation({
  handler: async (ctx, args) {
    await ctx.db.patch(args.id, { finishedAt: Date.now() });

    // Fill in any missing grades as a safety net
    // Most grades should already exist due to reactive grading
    const answers = await ctx.db.query("testAttemptAnswer")...

    for (const answer of answers) {
      const existingGrade = await ctx.db.query("questionGrade")...

      // Only create grade if it doesn't exist (edge case handling)
      if (!existingGrade) {
        await ctx.scheduler.runAfter(0, internal.common.grading.recalculateGrade, {
          testAttemptAnswerId: answer._id,
        });
      }
    }
  }
});
```

#### Safeguards Against Organizer Edits

**Problem**: Organizers may make mistakes and change correct answers or point values after participants have already been graded.

**Solution**: Confirmation system before retroactive changes

**1. Block Scoring Mode Changes (`convex/organizer/testSection.ts`)**

```typescript
export const update = mutation({
  handler: async (ctx, args) => {
    // Block scoring mode changes if test has any attempts (active or completed)
    if (args.data.scoringMode !== undefined &&
        args.data.scoringMode !== section.scoringMode) {

      const existingAttempts = await ctx.db
        .query("testAttempt")
        .withIndex("by_test", q => q.eq("testId", section.testId))
        .first();

      if (existingAttempts) {
        throw new ConvexError({
          message: "Cannot change scoring mode while test has active or completed attempts. This ensures all participants are graded consistently."
        });
      }
    }
    // ... rest of update logic
  }
});
```

**2. Question Edit Confirmation (`convex/organizer/question.ts`)**

```typescript
export const getAffectedGradesCount = query({
  // Returns count of existing questionGrade records for this question
  // Frontend uses this to show warning dialog

  handler: async (ctx, args) => {
    const grades = await ctx.db
      .query("questionGrade")
      .withIndex("by_question", q => q.eq("questionId", args.questionId))
      .filter(q => q.lte(q.field("deletedAt"), 0))
      .collect();

    return grades.length;
  }
});

export const update = mutation({
  args: {
    forceRegrade: v.optional(v.boolean()),  // NEW
  },
  handler: async (ctx, args) => {
    const isChangingOptions = args.data.options !== undefined;

    if (isChangingOptions && !args.forceRegrade) {
      const existingGrades = await ctx.db.query("questionGrade")...first();

      if (existingGrades) {
        const allGrades = await ctx.db.query("questionGrade")...collect();

        throw new ConvexError({
          message: "REGRADE_REQUIRED",
          data: { affectedGradesCount: allGrades.length },
        });
      }
    }

    // Update the question
    await ctx.db.patch(args.id, args.data);

    // Trigger regrading if forceRegrade is true
    if (isChangingOptions && args.forceRegrade) {
      await ctx.scheduler.runAfter(0, internal.common.grading.regradeAllForQuestion, {
        questionId: args.id,
      });
    }
  }
});
```

**3. Frontend Confirmation Dialog (`src/components/pages/question-details/index.tsx`)**

**Key Changes:**
- Removed read-only restrictions on finished tests
- Allows editing question text, options, and correct answers after test completion
- Updated warning message to inform about regrade confirmations
- Proper error handling for Convex errors (errors come through as `error.data`)

```typescript
// Updated warning message
{isTestFinished && (
  <Alert>
    <AlertDescription>
      This test has ended. Any changes to question options or correct answers
      will trigger a regrade confirmation to ensure fairness.
    </AlertDescription>
  </Alert>
)}

// Removed isTestFinished checks from:
// - Save buttons (now always visible)
// - Editor disabled prop (was: disabled={question === undefined || isTestFinished})
// - Options component isDisabled prop (was: isDisabled={isTestFinished})
// - Switch and input onChange handlers (removed isTestFinished guards)

const onSubmit = async (data, forceRegrade = false) => {
  try {
    await updateQuestion({
      id: question._id,
      data: { question: data.question, options: data.options },
      forceRegrade,
    });
  } catch (error: any) {
    // Convex errors come through as error.data when using ConvexError
    const errorData = error?.data;
    if (errorData?.message === "REGRADE_REQUIRED" || error?.message?.includes("REGRADE_REQUIRED")) {
      setPendingQuestionData(data);
      setAffectedGradesCount(errorData?.data?.affectedGradesCount || errorData?.affectedGradesCount || 0);
      setShowRegradeConfirmation(true);
      return;
    }
    throw error;
  }
};

// Dialog UI
<AlertDialog open={showRegradeConfirmation}>
  <AlertDialogContent>
    <AlertDialogTitle>Regrade Existing Answers?</AlertDialogTitle>
    <AlertDialogDescription>
      This question has already been answered by participants and graded.
      Changing the correct answer or options will affect {affectedGradesCount} existing grades.

      Would you like to automatically regrade all affected answers based on the new correct answer?
    </AlertDialogDescription>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction onClick={() => onSubmit(pendingData, true)}>
        Regrade All Answers
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### Edge Cases Handled

1. **Manual Grade Protection** - Never overwrites grades with `isOverridden: true`
2. **Missing Grades** - Test finish mutation fills in any missing grades as safety net
3. **Question Deletion** - Validates question exists and isn't deleted before allowing answers
4. **Scoring Mode Lock** - Prevents changing section scoring mode if any test attempts exist
5. **Confirmation Flow** - Warns organizer before regrading existing answers
6. **Convex Error Handling** - Properly handles ConvexError structure where errors come through as `error.data`

### Important Implementation Notes

**Error Handling Pattern:**
When throwing structured errors with `ConvexError({ message, data })`, the error structure on the frontend is:
```typescript
error.data = {
  message: "REGRADE_REQUIRED",
  data: { affectedGradesCount: 5 }
}
```

Not:
```typescript
error.message = "REGRADE_REQUIRED"  // ❌ Won't work
error.data = { affectedGradesCount: 5 }
```

**Read-Only Restrictions:**
Previously, questions were completely read-only after test finish. Now:
- ✅ Can edit question text, options, and correct answers
- ✅ Can change point values
- ✅ Can toggle multiple answers
- ❌ Cannot change question type (structural change)

**Save & Back Button Handling:**
The "Save & Back" button now properly handles the regrade confirmation dialog:
```typescript
const [shouldNavigateAfterSave, setShouldNavigateAfterSave] = useState(false);

// On "Save & Back" click
onClick={handleSubmit(async (data) => {
  setShouldNavigateAfterSave(true);
  const success = await onSubmit(data);
  if (success) {
    setShouldNavigateAfterSave(false);
    onBack();
  }
  // If dialog shown, shouldNavigateAfterSave stays true
})}

// When user confirms regrade
const handleConfirmRegrade = async () => {
  const success = await onSubmit(pendingQuestionData, true);
  if (success && shouldNavigateAfterSave) {
    setShouldNavigateAfterSave(false);
    onBack(); // Navigate back after successful regrade
  }
};
```

**Return Value Pattern:**
`onSubmit` now returns a boolean:
- `true` = Save successful, safe to navigate
- `false` = Save blocked (dialog shown or validation failed), do NOT navigate

### Migration Notes

- **Backward Compatibility**: Existing tests continue working - grades created on test finish will be skipped by reactive grading trigger
- **No Data Migration**: New system works alongside old system transparently
- **Gradual Rollout**: New tests use reactive grading, old tests keep existing behavior

### Files Changed

**Backend:**
- ✅ `convex/common/grading.ts` - NEW FILE - Recalculation helpers
- ✅ `convex/participant/testAttemptAnswer.ts` - Added reactive grading trigger
- ✅ `convex/participant/testAttempt.ts` - Simplified finish logic
- ✅ `convex/organizer/testSection.ts` - Block scoring mode changes
- ✅ `convex/organizer/question.ts` - Added confirmation system

**Frontend:**
- ✅ `src/components/pages/question-details/index.tsx` - Added regrade confirmation dialog

---

## 📚 Historical Research & Analysis

> **⚠️ NOTICE**: The sections below are historical research documents that analyzed various approaches and trade-offs. The actual implementation (documented above) differs from many proposals here. These sections are kept for historical context and understanding the problem space, but **DO NOT** use them as implementation reference.
>
> **For current system behavior, see the "Implementation Summary" section above.**

---

## Executive Summary (Historical Analysis)

**The Core Question**: Why do we have `isCorrect: boolean` in `testAttemptAnswer` when we already have a sophisticated `questionGrade` table with point-based scoring?

**The Answer**: Historical artifact from MVP development that now limits the platform's grading capabilities.

**The Impact**:
- ❌ No partial credit support
- ❌ Point-per-option scoring impossible
- ❌ Nuanced grading (essay scoring 0-10) hampered
- ❌ Duplicate logic across multiple files
- ❌ Confusion between auto-grading and manual grading

**Recommendation**: Remove `isCorrect` and embrace point-based grading architecture.

---

## Current State Analysis

### Schema Overview

#### `testAttemptAnswer` (What participants submitted)
```typescript
{
  testAttemptId: Id<"testAttempt">,
  questionId: Id<"question">,
  answerOptions: string[],      // Selected option IDs
  answerText: string,            // Text response
  answerMediaUrl: string,        // File/audio/video URL
  isCorrect: boolean,            // ⚠️ THE PROBLEM
}
```

#### `questionGrade` (How answers are evaluated)
```typescript
{
  questionId: Id<"question">,
  testAttemptAnswerId: Id<"testAttemptAnswer">,

  autoScore: number,             // Auto-calculated points
  manualScore: number,           // Grader-assigned points
  finalScore: number,            // The score that counts
  maxScore: number,              // Total possible points

  feedback: string,              // Grader comments
  gradedBy: Id<"users">,         // Who graded it
  gradedAt: number,              // When graded
  needsReview: boolean,          // Flagged for review
  isOverridden: boolean,         // Manual override?
}
```

#### `question` (How scoring should work)
```typescript
{
  type: "multiple-choice" | "text-field" | "slider-scale" | ...,
  pointValue: number,            // Total question points
  options: [{
    id: string,
    text: string,
    isCorrect: boolean,          // ⚠️ ALSO PROBLEMATIC
    pointValue: number,          // Individual option points
  }],
}
```

### Current Auto-Grading Logic

**Location**: `convex/participant/testAttempt.ts:273-349`, `convex/organizer/testResult.ts:142-173`

**Flow**:
1. When test finishes → Calculate `isCorrect` for each answer
2. Store boolean in `testAttemptAnswer.isCorrect`
3. Later, when grading → Convert to points: `isCorrect ? maxScore : 0`

**Critical Limitation**:
```typescript
// convex/organizer/grading.ts:173
autoScore: answer.isCorrect ? maxScore : 0,
```

This is **binary scoring**: all points or no points. No middle ground.

---

## The Fundamental Problem

### Why `isCorrect` Exists

**Historical Context** (likely):
1. MVP needed quick way to show "right/wrong" to participants
2. Simple UI: green checkmark or red X
3. Easier to implement than point calculations
4. "We'll add advanced grading later"

**Why It Persists**:
1. Used in result displays (`participant/testResult.ts:84-101`)
2. Used in organizer dashboards (`organizer/testResult.ts:142-173`)
3. Fear of breaking existing tests
4. "If it ain't broke, don't fix it" mentality

### Why It's Actually Broken

#### Problem 1: Partial Credit Impossible

**Scenario**: Multiple-choice with partial credit
```
Question: "Select all prime numbers" (10 points)
Options:
  A. 2 (correct, 2.5 pts)
  B. 3 (correct, 2.5 pts)
  C. 4 (wrong, 0 pts)
  D. 5 (correct, 2.5 pts)
  E. 7 (correct, 2.5 pts)

Student selects: A, B, C

Expected: 5 points (2 correct, 1 wrong)
Current system: 0 points (not 100% correct = isCorrect: false)
```

**Why This Matters**:
- Educational platforms NEED partial credit
- Discourages guessing if "all or nothing"
- More fair assessment of partial knowledge

#### Problem 2: Point-Per-Option Scoring

**Scenario**: Weighted options
```
Question: "What is the BEST solution?" (10 points)
Options:
  A. "Perfect solution" (10 pts, isCorrect: true)
  B. "Good solution" (7 pts, isCorrect: false)  ⚠️ Not "correct" but worth points!
  C. "Acceptable solution" (4 pts, isCorrect: false)
  D. "Poor solution" (0 pts, isCorrect: false)

Student selects: B

Expected: 7 points
Current system: 0 points (isCorrect: false)
```

**Why This Matters**:
- Real-world questions aren't binary
- "Best answer" vs "acceptable answer"
- Professional certifications use this model

#### Problem 3: Slider Scale Questions

**Scenario**: "Rate your agreement 1-10"
```
Question: "How important is climate action?" (10 points)
Slider: 1 (not important) to 10 (very important)

No "correct" answer, but organizer wants to give:
- 10 points for selecting 8-10
- 5 points for selecting 5-7
- 2 points for selecting 1-4

Current system: Can't represent this with isCorrect: boolean
```

#### Problem 4: Matching Pairs Partial Credit

**Scenario**: Match 5 terms to definitions (10 points)
```
Correct matches: A-1, B-2, C-3, D-4, E-5
Student matches: A-1 ✓, B-3 ✗, C-3 ✓, D-2 ✗, E-5 ✓

Expected: 6 points (3 out of 5 correct = 3 * 2 pts)
Current system: 0 points (not perfect match)
```

#### Problem 5: Essay Grading Confusion

**Scenario**: Open-ended text question
```
Question: "Explain photosynthesis" (20 points)

Current flow:
1. Student submits essay
2. Auto-grading sets: isCorrect = false (always, for text questions)
3. Grader manually assigns: manualScore = 15
4. System calculates: autoScore = isCorrect ? 20 : 0 = 0
5. Final: finalScore = 15, autoScore = 0

But autoScore = 0 is misleading!
There's no "auto" score for essays, not "auto-calculated to zero"
```

**Why This Matters**:
- Confusing for graders
- Reports show "0 auto score" which looks like system error
- Should be: autoScore = undefined/null for manual-only questions

---

## Edge Cases & Scenarios

### Edge Case 1: Negative Scoring

**Question**: Should wrong answers deduct points?

**Use Case**: Discourage guessing on high-stakes tests
```
Question: Multiple choice, 10 points
- Correct answer: +10 points
- Wrong answer: -2 points
- No answer: 0 points
```

**Current System**: Can't support this

**Trade-offs**:
- ✅ Pro: Discourages random guessing
- ✅ Pro: Common in standardized tests (SAT, GRE)
- ❌ Con: Can result in negative test scores
- ❌ Con: Stressful for students
- ❌ Con: Complex UI (show negative scores?)

**Decision Point**: Should we support this?
- **If YES**: Need `question.negativePointValue` field
- **If NO**: Document why we're opinionated against it

### Edge Case 2: Answer Order Matters

**Question**: Should we support questions where answer ORDER affects scoring?

**Use Case**: "Rank these options from most to least important"
```
Question: "Rank programming principles by importance" (10 points)
Correct order: [A, B, C, D, E]

Student answer: [A, C, B, D, E]
- A in position 1: correct (+2 pts)
- C in position 2: wrong (0 pts)
- B in position 3: wrong (0 pts)
- D in position 4: correct (+2 pts)
- E in position 5: correct (+2 pts)

Score: 6/10 points
```

**Current System**: Can't differentiate order, only presence

**Trade-offs**:
- ✅ Pro: Enables ranking questions
- ✅ Pro: Tests deeper understanding
- ❌ Con: Complex to implement
- ❌ Con: Complex for students to understand
- ❌ Con: Need new question type

**Decision Point**: Wait for v2 or implement now?

### Edge Case 3: Time-Based Bonus

**Question**: Should faster answers get bonus points?

**Use Case**: Speed rounds, timed quizzes
```
Question: 10 base points
- Answered in <30s: +5 bonus
- Answered in 30-60s: +2 bonus
- Answered in >60s: no bonus
```

**Current System**: No timestamp per answer

**Trade-offs**:
- ✅ Pro: Gamification
- ✅ Pro: Tests quick recall
- ❌ Con: Disadvantages slower thinkers
- ❌ Con: Accessibility concerns
- ❌ Con: Need answer timestamps

**Decision Point**: Out of scope or future feature?

### Edge Case 4: Confidence-Weighted Scoring

**Question**: Should students be able to wager points?

**Use Case**: "How confident are you?"
```
Question: 10 points base
Student chooses confidence level:
- Very confident (2x multiplier): Correct = 20 pts, Wrong = -10 pts
- Confident (1.5x): Correct = 15 pts, Wrong = -5 pts
- Unsure (1x): Correct = 10 pts, Wrong = 0 pts
```

**Current System**: Doesn't track confidence

**Trade-offs**:
- ✅ Pro: Tests metacognition
- ✅ Pro: Interesting research applications
- ❌ Con: Complex UX
- ❌ Con: Can game the system
- ❌ Con: Need confidence field

**Decision Point**: Academic research feature or overkill?

### Edge Case 5: Group Question Dependencies

**Question**: Should one question's answer affect another's scoring?

**Use Case**: Multi-part questions
```
Question 1: "What is 2+2?" (5 points)
Question 2: "What is [Q1 answer] + 3?" (10 points)

If Q1 wrong but Q2 calculation correct:
- Give partial credit for Q2?
- Or mark Q2 wrong since based on wrong premise?
```

**Current System**: Each question independent

**Trade-offs**:
- ✅ Pro: More fair for cascading errors
- ✅ Pro: Tests process over answer
- ❌ Con: Very complex to implement
- ❌ Con: Hard to explain to students

**Decision Point**: Scope creep or essential feature?

### Edge Case 6: Retroactive Grading Changes

**Question**: What happens when organizer changes question points after test is taken?

**Scenario**:
```
1. Question created: 10 points
2. Student takes test, gets it correct
3. Grade calculated: 10/10
4. Organizer realizes question too easy, changes to 5 points
5. What should student's score be?
   - Keep 10/10? (unfair to later students)
   - Recalculate to 5/5? (unfair to student)
   - Lock after first submission? (inflexible)
```

**Current System**: Direct reference to `question.pointValue` - changes affect all

**Trade-offs**:
- ✅ Pro: Snapshot points at test time (fair, but complex)
- ✅ Pro: Allow recalculation (flexible, but confusing)
- ❌ Con: Lock after publish (safe, but inflexible)

**Decision Point**: Which model do we choose?

### Edge Case 7: Regrading After Manual Review

**Question**: If auto-graded as correct, can grader override to wrong?

**Scenario**:
```
Multiple choice question:
- Student selects correct option (auto: isCorrect = true)
- Grader reviews and thinks student guessed
- Or: Grader notices student selected right answer for wrong reason

Should grader be able to:
1. Override to 0 points?
2. Give partial credit?
3. Both?
```

**Current System**: `manualScore` overrides, but `isCorrect` stays true

**This creates confusion**:
```typescript
{
  isCorrect: true,        // Auto-graded as correct
  autoScore: 10,          // System gave 10 points
  manualScore: 0,         // Grader gave 0 points
  finalScore: 0,          // Manual wins
  isOverridden: true
}
```

**Why confusing**: `isCorrect: true` but `finalScore: 0` seems contradictory

**Better approach**: Remove `isCorrect`, only use scores
```typescript
{
  autoScore: 10,          // System calculated 10
  manualScore: 0,         // Grader assigned 0
  finalScore: 0,          // Manual wins
  isOverridden: true
}
```

---

## Design Philosophies & Trade-offs

### Philosophy 1: Flexibility vs Simplicity

**The Spectrum**:
```
Simple                                              Complex
|-------|-------|-------|-------|-------|-------|
Binary  Points  Partial  Weighted  Rubric  AI-Graded
```

**Binary** (current):
- ✅ Easy to implement
- ✅ Easy to understand
- ✅ Fast computation
- ❌ Limited educational value
- ❌ Can't express nuance

**Point-Based** (proposed):
- ✅ Industry standard
- ✅ Supports partial credit
- ✅ Flexible enough for most cases
- ❌ More complex logic
- ❌ Need validation

**Rubric-Based** (future?):
- ✅ Gold standard for essays
- ✅ Transparent criteria
- ✅ Educational best practice
- ❌ Very complex to build
- ❌ UI/UX challenge

**Decision**: Start with point-based, leave room for rubrics later

### Philosophy 2: Automatic vs Manual Grading

**The Question**: Should system try to auto-grade everything, or clearly separate auto-gradable from manual-only?

**Option A: Auto-Grade Everything Possible**
```typescript
type Question = {
  autoGradable: boolean,  // Can system grade this?
  autoGradeLogic: string, // How to grade
}
```
✅ Pro: Reduces grader workload
✅ Pro: Instant feedback for students
❌ Con: Complex logic for edge cases
❌ Con: False confidence in "auto" scores

**Option B: Explicit Manual-Only Flag**
```typescript
type Question = {
  requiresManualGrading: boolean,
  autoGradingStrategy?: "exact-match" | "partial-credit" | "weighted",
}
```
✅ Pro: Clear expectations
✅ Pro: Simpler implementation
✅ Pro: Organizer consciously chooses
❌ Con: More setup work

**Option C: Infer from Question Type**
```typescript
const MANUAL_TYPES = ["text-field", "file-upload", "audio-response", "video-response"];
const AUTO_TYPES = ["multiple-choice", "yes-or-no", "dropdown"];
const HYBRID_TYPES = ["fill-the-blank"]; // Could auto-grade with keyword matching
```
✅ Pro: No extra config needed
✅ Pro: Sensible defaults
❌ Con: Inflexible (what if organizer wants manual MC review?)
❌ Con: Hidden logic

**Decision**: Combination of B + C
- Infer from type as default
- Allow organizer to override
- UI shows "This will be auto-graded" or "Requires manual review"

### Philosophy 3: Data Denormalization vs Normalization

**The Question**: Should `questionGrade` store a snapshot of question settings, or reference live question?

**Current**: Reference live question
```typescript
questionGrade = {
  questionId: "q123",
  maxScore: question.pointValue,  // ⚠️ Live reference
}
```

**Problem**: If question changes, grades change retroactively

**Option A: Snapshot Everything**
```typescript
questionGrade = {
  questionId: "q123",
  questionSnapshot: {
    question: "What is 2+2?",
    type: "multiple-choice",
    pointValue: 10,
    options: [...],
  },
  maxScore: 10,  // Frozen at grade time
}
```
✅ Pro: Audit trail
✅ Pro: No retroactive changes
✅ Pro: Can show "question at time of test"
❌ Con: Larger database
❌ Con: Redundant data
❌ Con: More complex queries

**Option B: Snapshot Only Points**
```typescript
questionGrade = {
  questionId: "q123",
  maxScoreAtTimeOfGrade: 10,
  currentMaxScore: question.pointValue,  // For comparison
}
```
✅ Pro: Smaller footprint
✅ Pro: Can detect changes
✅ Pro: Can recalculate if needed
❌ Con: Partial audit trail
❌ Con: Lost context on why points changed

**Decision**: Start with Option B, consider Option A if audit requirements arise

### Philosophy 4: Optimistic vs Pessimistic Grading

**The Question**: For ambiguous cases, give benefit of doubt or not?

**Example**: Fill-in-the-blank with typo
```
Expected: "photosynthesis"
Student: "photosynthesys"  (typo)
```

**Optimistic**:
- ✅ Use fuzzy matching (Levenshtein distance)
- ✅ Accept common misspellings
- ✅ More forgiving
- ❌ Could accept wrong answers
- ❌ Reduces rigor

**Pessimistic**:
- ✅ Exact match only
- ✅ Clear standards
- ❌ Harsh on typos
- ❌ Discourages trying

**Balanced**:
- Auto-grade as wrong
- Flag for manual review if close match
- Grader decides

**Decision**: Balanced approach
```typescript
autoScore: 0,
needsReview: true,
reviewReason: "Close match to 'photosynthesis' (1 character difference)",
```

---

## Proposed Solutions

### Solution 1: Minimal Change (Deprecate but Keep)

**Approach**: Keep `isCorrect` for backward compatibility, but stop using it

**Changes**:
1. Don't write to `isCorrect` anymore (leave undefined)
2. Update auto-grading to calculate `autoScore` directly
3. Update UI to show scores instead of checkmarks
4. In 6 months, remove field from schema

**Migration**:
```typescript
// Old
isCorrect: true,
autoScore: answer.isCorrect ? maxScore : 0,

// New
isCorrect: undefined,  // Deprecated
autoScore: calculateAutoScore(question, answer),
```

**Pros**:
✅ Minimal risk
✅ Gradual migration
✅ Existing data still works

**Cons**:
❌ Prolonged transition
❌ Confusing to have dead field
❌ Doesn't fully solve problem

**Verdict**: Safe but slow

### Solution 2: Hard Cut (Remove Immediately)

**Approach**: Delete `isCorrect` from schema, refactor all logic

**Changes**:
1. Remove `testAttemptAnswer.isCorrect` from schema
2. Remove all read/write logic
3. Update all queries to use `questionGrade` table
4. Recalculate all existing grades

**Migration**:
```typescript
// For existing tests:
const answers = await db.query("testAttemptAnswer")...;
for (const answer of answers) {
  const grade = await db.query("questionGrade")
    .filter(q => q.eq("testAttemptAnswerId", answer._id))
    .first();

  if (!grade) {
    // Create grade from old isCorrect
    await db.insert("questionGrade", {
      autoScore: answer.isCorrect ? question.pointValue : 0,
      finalScore: answer.isCorrect ? question.pointValue : 0,
      // ...
    });
  }
}
```

**Pros**:
✅ Clean break
✅ Forces full implementation
✅ No technical debt

**Cons**:
❌ High risk
❌ Could break existing tests
❌ All-or-nothing

**Verdict**: Fast but risky

### Solution 3: Parallel Systems (New Field, Old Field Coexists)

**Approach**: Add `autoScore` to `testAttemptAnswer`, compute both `isCorrect` and `autoScore`

**Changes**:
1. Add `testAttemptAnswer.autoCalculatedScore: number`
2. Compute both during auto-grading
3. Migrate UI to use `autoCalculatedScore`
4. Eventually remove `isCorrect`

**Schema**:
```typescript
testAttemptAnswer = {
  isCorrect: boolean,              // Deprecated, computed as autoScore === maxScore
  autoCalculatedScore: number,     // New source of truth
}
```

**Pros**:
✅ No breaking changes
✅ Can compare old vs new
✅ Easy rollback

**Cons**:
❌ Duplicate data
❌ Risk of inconsistency
❌ More confusing

**Verdict**: Middle ground

### Solution 4: Recommended Approach (Hybrid)

**Approach**: Embrace `questionGrade` as source of truth, treat `testAttemptAnswer` as pure submission data

**Philosophy**:
- `testAttemptAnswer` = What student submitted (immutable)
- `questionGrade` = How it was evaluated (mutable, can be recalculated)

**Changes**:

1. **Remove `isCorrect` from schema**
   ```typescript
   export const testAttemptAnswer = defineTable({
     testAttemptId: v.id("testAttempt"),
     questionId: v.id("question"),
     answerOptions: v.optional(v.array(v.string())),
     answerText: v.optional(v.string()),
     // isCorrect: REMOVED
   })
   ```

2. **Auto-create `questionGrade` on test finish**
   ```typescript
   // convex/participant/testAttempt.ts - finish mutation

   for (const question of questions) {
     const answer = answers.find(a => a.questionId === question._id);

     const { autoScore, needsReview } = calculateAutoScore(question, answer);

     await ctx.db.insert("questionGrade", {
       questionId: question._id,
       testAttemptAnswerId: answer._id,
       testAttemptId: args.id,
       testId: test._id,
       participantId: attempt.participantId,

       autoScore,
       manualScore: undefined,
       finalScore: autoScore,  // Start with auto, manual can override
       maxScore: question.pointValue || 1,

       needsReview,
       isOverridden: false,
     });
   }
   ```

3. **Implement `calculateAutoScore` function**
   ```typescript
   function calculateAutoScore(
     question: Question,
     answer: TestAttemptAnswer
   ): { autoScore: number, needsReview: boolean } {

     switch (question.type) {
       case "multiple-choice":
       case "yes-or-no":
         return calculateMultipleChoiceScore(question, answer);

       case "text-field":
       case "file-upload":
       case "audio-response":
       case "video-response":
         return { autoScore: 0, needsReview: true };

       case "dropdown":
         return calculateDropdownScore(question, answer);

       case "slider-scale":
         return calculateSliderScore(question, answer);

       case "matching-pairs":
         return calculateMatchingScore(question, answer);

       default:
         return { autoScore: 0, needsReview: true };
     }
   }
   ```

4. **Multiple Choice with Partial Credit**
   ```typescript
   function calculateMultipleChoiceScore(
     question: Question,
     answer: TestAttemptAnswer
   ): { autoScore: number, needsReview: boolean } {

     if (!answer.answerOptions || !question.options) {
       return { autoScore: 0, needsReview: false };
     }

     const maxScore = question.pointValue || 1;

     // Strategy 1: All-or-nothing (current behavior)
     if (!question.allowPartialCredit) {
       const correctIds = question.options
         .filter(o => o.isCorrect)
         .map(o => o.id);

       const isFullyCorrect =
         correctIds.length === answer.answerOptions.length &&
         correctIds.every(id => answer.answerOptions.includes(id)) &&
         answer.answerOptions.every(id => correctIds.includes(id));

       return {
         autoScore: isFullyCorrect ? maxScore : 0,
         needsReview: false
       };
     }

     // Strategy 2: Point-per-option
     if (question.options.some(o => o.pointValue !== undefined)) {
       const score = answer.answerOptions.reduce((sum, optionId) => {
         const option = question.options.find(o => o.id === optionId);
         return sum + (option?.pointValue || 0);
       }, 0);

       return {
         autoScore: Math.min(score, maxScore),  // Cap at max
         needsReview: false
       };
     }

     // Strategy 3: Proportional partial credit
     const correctIds = question.options
       .filter(o => o.isCorrect)
       .map(o => o.id);

     const correctSelected = answer.answerOptions.filter(id =>
       correctIds.includes(id)
     ).length;

     const incorrectSelected = answer.answerOptions.filter(id =>
       !correctIds.includes(id)
     ).length;

     const pointsPerCorrect = maxScore / correctIds.length;
     const score = (correctSelected * pointsPerCorrect) -
                   (incorrectSelected * pointsPerCorrect * 0.5);  // Penalty for wrong

     return {
       autoScore: Math.max(0, Math.min(score, maxScore)),
       needsReview: false
     };
   }
   ```

5. **Update UI to show scores**
   ```typescript
   // Before: participant/testResult.tsx
   {isCorrect ? <CheckIcon /> : <XIcon />}

   // After:
   {grade.finalScore}/{grade.maxScore} pts
   {grade.finalScore === grade.maxScore && <CheckIcon />}
   ```

**Pros**:
✅ Clean separation of concerns
✅ Supports all advanced scenarios
✅ Backward compatible (can compute isCorrect as `finalScore === maxScore`)
✅ Scalable for future features

**Cons**:
❌ More initial work
❌ Need to migrate existing data
❌ Requires updating UI

**Migration Path**:
1. Week 1: Add `calculateAutoScore`, create `questionGrade` on new tests
2. Week 2: Backfill `questionGrade` for existing tests
3. Week 3: Update UI to use grades instead of `isCorrect`
4. Week 4: Remove `isCorrect` from schema

---

## Migration Strategy

### Phase 1: Preparation (No Schema Changes)

**Goal**: Build new system alongside old system

**Tasks**:
1. ✅ Create `calculateAutoScore` helper function
2. ✅ Add unit tests for scoring logic
3. ✅ Create migration script (dry-run mode)
4. ✅ Document new grading model

**Validation**:
- Run migration script on dev database
- Compare old `isCorrect` with new `autoScore`
- Identify any discrepancies

### Phase 2: Dual-Write (Schema Transition)

**Goal**: Write to both systems, read from old system

**Tasks**:
1. ✅ Update `testAttempt.finish` to create `questionGrade`
2. ✅ Still write `isCorrect` to `testAttemptAnswer`
3. ✅ Add feature flag: `USE_NEW_GRADING`
4. ✅ Monitor for errors

**Validation**:
- All new tests have `questionGrade` entries
- `isCorrect` and `finalScore` match for simple cases
- No performance degradation

### Phase 3: Dual-Read (UI Transition)

**Goal**: Switch UI to read from new system, validate against old

**Tasks**:
1. ✅ Update result pages to use `questionGrade`
2. ✅ Add comparison logging: log when `isCorrect` != `(finalScore === maxScore)`
3. ✅ Update organizer dashboard
4. ✅ Participant results page

**Validation**:
- No UI regressions
- Scores display correctly
- Comparison logs show no discrepancies

### Phase 4: Backfill (Data Migration)

**Goal**: Migrate historical data

**Script**:
```typescript
export const backfillQuestionGrades = internalMutation({
  args: { batchSize: v.number() },
  async handler(ctx, args) {

    // Find answers without grades
    const answersWithoutGrades = await ctx.db
      .query("testAttemptAnswer")
      .filter(q => q.lte(q.field("deletedAt"), 0))
      .take(args.batchSize);

    let created = 0;

    for (const answer of answersWithoutGrades) {
      // Check if grade exists
      const existingGrade = await ctx.db
        .query("questionGrade")
        .withIndex("by_answer", q => q.eq("testAttemptAnswerId", answer._id))
        .first();

      if (existingGrade) continue;

      // Get question
      const question = await ctx.db.get(answer.questionId);
      if (!question) continue;

      // Get attempt for participant ID
      const attempt = await ctx.db.get(answer.testAttemptId);
      if (!attempt) continue;

      // Calculate score
      const { autoScore, needsReview } = calculateAutoScore(question, answer);

      // Create grade
      await ctx.db.insert("questionGrade", {
        questionId: answer.questionId,
        testAttemptAnswerId: answer._id,
        testAttemptId: answer.testAttemptId,
        testId: answer.testId,
        participantId: attempt.participantId,

        autoScore,
        manualScore: undefined,
        finalScore: autoScore,
        maxScore: question.pointValue || 1,

        needsReview,
        isOverridden: false,

        // Metadata
        gradedAt: Date.now(),
        gradedBy: undefined,  // System-generated
      });

      created++;
    }

    return { created, remaining: answersWithoutGrades.length - created };
  }
});

// Scheduler to run in batches
export const scheduleBackfill = internalMutation({
  async handler(ctx) {
    const result = await ctx.runMutation(internal.backfill.backfillQuestionGrades, {
      batchSize: 100
    });

    if (result.remaining > 0) {
      // Schedule next batch in 5 minutes
      await ctx.scheduler.runAfter(5 * 60 * 1000, internal.backfill.scheduleBackfill);
    }
  }
});
```

**Execution**:
1. Test on staging with small batch
2. Run on production during low-traffic hours
3. Monitor error rates
4. Validate randomly sampled records

### Phase 5: Schema Cleanup

**Goal**: Remove deprecated field

**Tasks**:
1. ✅ Remove all code that reads `isCorrect`
2. ✅ Remove all code that writes `isCorrect`
3. ✅ Update schema definition
4. ✅ Deploy

**Note**: Convex automatically handles schema migrations, old documents keep the field but new ones won't have it

**Final Validation**:
- Search codebase for `isCorrect` - should only appear in this doc
- Run full test suite
- Monitor production for 48 hours

---

## Implementation Roadmap

### Week 1: Foundation
- [ ] Create `calculateAutoScore` helper module
- [ ] Write comprehensive unit tests
- [ ] Add `question.allowPartialCredit` field to schema
- [ ] Document scoring strategies

### Week 2: Partial Credit for Multiple Choice
- [ ] Implement proportional scoring
- [ ] Implement point-per-option scoring
- [ ] Add UI toggle: "Allow partial credit"
- [ ] Test with sample questions

### Week 3: Dual-Write System
- [ ] Update `testAttempt.finish` to create grades
- [ ] Add feature flag
- [ ] Deploy to staging
- [ ] Run for 1 week, monitor

### Week 4: UI Transition
- [ ] Update participant result pages
- [ ] Update organizer grading UI
- [ ] Add score displays
- [ ] Remove checkmark/X icons (or make conditional)

### Week 5: Backfill & Validation
- [ ] Run backfill script
- [ ] Validate sample of migrated data
- [ ] Compare old vs new systems
- [ ] Fix any discrepancies

### Week 6: Cleanup
- [ ] Remove `isCorrect` from schema
- [ ] Remove all related code
- [ ] Update documentation
- [ ] Deploy to production

### Week 7: Advanced Features (Optional)
- [ ] Slider scale scoring
- [ ] Matching pairs partial credit
- [ ] Fill-the-blank fuzzy matching
- [ ] Custom scoring rubrics

---

## Open Questions for Discussion

### Question 1: Partial Credit Model

Which partial credit model should be default for multiple-choice?

**Option A: Proportional**
```
4 correct options, student selects 3 correct + 1 wrong
Score: (3/4) * maxPoints - (1/4) * maxPoints * penalty = 50%
```

**Option B: Point-per-option**
```
Each option has explicit point value
Correct options worth +2.5, wrong options worth -1
Student score: sum of selected options
```

**Option C: Let organizer choose per question**
```
UI: "Partial credit strategy: [Proportional / Point-based / None]"
```

**Recommendation**: Option C, default to Proportional

### Question 2: Negative Scores

Should we allow negative scores on individual questions? On total test score?

**Examples**:
- Question with many wrong answers selected: -5 points
- Should clamp to 0? Or allow -5?
- Test total: 90 points - 5 points = 85, or clamp question to 0 = 90?

**Recommendation**: Clamp questions to 0, but show "penalty applied" in UI

### Question 3: Rounding

How should we round fractional scores?

**Example**:
```
10 points max, student gets 6.666... points

Round to: 6.67? 6.7? 7? 6?
```

**Options**:
- A: Store as float, display rounded to 2 decimals
- B: Round to nearest 0.5
- C: Round to nearest integer
- D: Let organizer configure per test

**Recommendation**: Option A (store precise, display rounded)

### Question 4: Manual Override Behavior

When grader manually scores, should system remember the auto-score?

**Current Proposal**:
```typescript
{
  autoScore: 7,      // System calculated 7
  manualScore: 10,   // Grader gave 10
  finalScore: 10,    // Manual wins
  isOverridden: true
}
```

**Alternative**:
```typescript
{
  autoScore: 10,     // Replace auto-score
  manualScore: 10,
  finalScore: 10,
  isOverridden: true,
  originalAutoScore: 7  // Keep history
}
```

**Recommendation**: First proposal (keep both, don't overwrite)

### Question 5: Grading UI

Should organizer see auto-score before assigning manual score?

**Option A: Show auto-score**
```
System calculated: 7/10 points
Your score: [____] / 10
```
✅ Pro: Grader knows system's assessment
❌ Con: Anchoring bias

**Option B: Hide auto-score**
```
Your score: [____] / 10

(After submission): System calculated 7/10
```
✅ Pro: Unbiased manual grading
❌ Con: Can't verify system logic

**Option C: Collapsible**
```
Your score: [____] / 10

[Show auto-score] (collapsed by default)
```

**Recommendation**: Option C

---

## Success Metrics

How do we know the refactor was successful?

### Technical Metrics
- ✅ Zero `isCorrect` references in codebase
- ✅ All tests have `questionGrade` entries
- ✅ <1% discrepancy between old and new scores
- ✅ No increase in API latency
- ✅ No increase in database load

### Product Metrics
- ✅ Organizers use partial credit feature
- ✅ Fewer support requests about "unfair grading"
- ✅ Higher test completion rates (less discouragement)
- ✅ More diverse question types used

### User Feedback
- ✅ Organizers: "Grading is more flexible"
- ✅ Participants: "Fairer assessment"
- ✅ No complaints about "broken scores"

---

## Conclusion

**The Path Forward**:

1. **Remove `isCorrect`** - it's a binary system in a nuanced world
2. **Embrace `questionGrade`** - it's already built for this
3. **Implement point-based auto-grading** - industry standard
4. **Support partial credit** - educational best practice
5. **Clear separation**: submission (immutable) vs. evaluation (mutable)

**Timeline**: 6-8 weeks for full migration

**Risk Level**: Medium (with proper phased rollout)

**Value**: High (unlocks advanced features, fairer assessments)

---

**Next Steps**: Review this document, discuss open questions, and decide on:
1. Partial credit model
2. Migration timeline
3. Feature prioritization (must-have vs. nice-to-have)

Then proceed to implementation.
