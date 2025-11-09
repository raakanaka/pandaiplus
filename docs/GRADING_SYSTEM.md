# Grading System

**Status**: ✅ Production Ready
**Last Updated**: 2025-11-10

## Quick Overview

The grading system supports flexible scoring modes for test questions with automatic and manual grading capabilities.

### Features

- ✅ **Reactive Grading** - Grades created instantly when answers submitted
- ✅ **Percentage-based scoring** (default) - All questions equal weight
- ✅ **Point-based scoring** (optional) - Custom points per question
- ✅ **Section-level configuration** - Choose scoring mode per section
- ✅ **Automatic result blocking** - Hide results until manual-review questions are graded
- ✅ **Regrade confirmations** - Prevent accidental score changes
- ✅ **Manual grading interface** - With feedback support

---

## Scoring Modes

### 1. Percentage-based (Default)
- All questions have equal weight
- No configuration needed
- Shows: "10/14 = 71%"

### 2. Point-based (Optional)
- Organizers assign custom points per question
- Different questions can have different weights
- Example: Q1=5pts, Q2=10pts, Q3=5pts
- Shows: "15/20 = 75%"

### 3. Weighted (Future)
- Dynamic scoring based on difficulty
- Archived for future implementation
- See: [`archive/GRADING_FUTURE_FEATURES.md`](./archive/GRADING_FUTURE_FEATURES.md)

---

## Key Implementation Files

### Backend (Convex)
- `convex/common/autoGrading.ts` - Auto-grading logic
- `convex/common/grading.ts` - Reactive grading system
- `convex/organizer/grading.ts` - Manual grading
- `convex/organizer/testResult.ts` - Score calculations
- `convex/schemas/testSection.ts` - Scoring mode config

### Frontend (React)
- `src/components/shared/dialog-edit-section.tsx` - Scoring mode selector
- `src/components/pages/question-details/index.tsx` - Point value input & regrade dialog
- `src/routes/(participant)/s.$testId.results.tsx` - Result blocking UI
- `src/components/pages/test-details/review.tsx` - Grading interface

---

## How It Works

### 1. Test Creation
Organizers choose scoring mode per section:
- Percentage-based (default, no setup)
- Point-based (enter point values per question)

### 2. Test Taking
When participants submit answers:
- Grades created instantly (reactive grading)
- Auto-graded for objective questions (multiple-choice, yes/no, etc.)
- Flagged for manual review for subjective questions (text, file upload, etc.)

### 3. Results Display
Participants see results when:
- All auto-gradable questions have scores
- All manual-review questions have been graded by organizer

If questions need manual review, results are blocked with a message.

### 4. Manual Grading
Organizers can:
- Review all submissions in the Review tab
- Assign scores and feedback
- Override auto-scores if needed
- System protects manual grades from being overwritten

### 5. Question Editing After Submission
If organizers edit questions after participants submit:
- Confirmation dialog appears
- Shows count of affected grades
- Option to automatically regrade or cancel
- Manual grades are never auto-regraded (protected)

---

## Database Schema

### `questionGrade` (Core grading table)
```typescript
{
  questionId: Id<"question">,
  testAttemptAnswerId: Id<"testAttemptAnswer">,

  autoScore: number,        // System-calculated score
  manualScore: number,      // Grader-assigned score
  finalScore: number,       // The score that counts (manual overrides auto)
  maxScore: number,         // Total possible points

  needsReview: boolean,     // Requires manual grading?
  isOverridden: boolean,    // Manual score provided?
  feedback: string,         // Grader comments
}
```

### `testSection`
```typescript
{
  scoringMode: "percentage" | "point-based" | "weighted"  // Default: "percentage"
}
```

---

## Question Types & Auto-Grading

### Auto-Gradable
- Multiple choice
- Yes/No
- Dropdown
- Matching pairs
- Slider scale (with configured ranges)

### Requires Manual Review
- Text field
- File upload
- Audio response
- Video response

---

## Result Blocking Logic

Results are blocked when:
```typescript
hasQuestionsNeedingReview = grades.some(g => g.needsReview && !g.isOverridden)
```

Participants see:
- ⏳ "Your test is being reviewed" message
- Explanation about manual grading
- Promise of email notification when ready

---

## Future Features (Archived)

Advanced features documented for future implementation based on market demand:

- **Weighted scoring** - Dynamic difficulty-based point values
- **Advanced partial credit** - Point-per-option, fuzzy text matching
- **Custom rubrics** - Multi-criteria essay grading

See: [`archive/GRADING_FUTURE_FEATURES.md`](./archive/GRADING_FUTURE_FEATURES.md)

---

## Complete Documentation

For detailed implementation notes, historical context, and design decisions:

**📁 Archived Documentation:**
- [`archive/GRADING_SYSTEM_REFACTOR.md`](./archive/GRADING_SYSTEM_REFACTOR.md) - Complete implementation history
- [`archive/GRADING_FUTURE_FEATURES.md`](./archive/GRADING_FUTURE_FEATURES.md) - Future feature specifications

---

## Common Use Cases

### Use Case 1: Simple Quiz (Default)
- Use percentage-based scoring
- All questions auto-graded
- Results shown immediately

### Use Case 2: Weighted Exam
- Use point-based scoring
- Assign higher points to harder questions
- Mix of auto-graded and manual-review questions
- Results blocked until manual grading complete

### Use Case 3: Essay Test
- Use percentage or point-based
- All questions require manual review
- Results always blocked until grading complete

---

**Last Updated**: 2025-11-10
**Status**: Production Ready - All core features implemented and tested
