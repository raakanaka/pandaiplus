# Grading System: Future Features

**Status**: 📋 Planned (Implement based on market demand)
**Created**: 2025-11-10
**Parent Document**: `../GRADING_SYSTEM_REFACTOR.md`

> **Note:** These features were deferred to focus on going to market. They represent Phase 5 of the grading system implementation and should be prioritized based on user feedback and market demand.

---

## Overview

This document contains advanced grading features that were designed but deferred for future implementation. The core grading system (Phases 1-4) is complete and production-ready. These features should be implemented when:

1. Users explicitly request them
2. Market competitors implement similar features
3. Educational use cases require more sophisticated grading

---

## Phase 5: Advanced Features

### 1. Weighted Scoring Mode

**Description**: Dynamically adjust question worth based on difficulty, calculated after test completion based on participant success rates.

**Use Case**:
- Harder questions (20% success rate) worth more points
- Easy questions (80% success rate) worth fewer points
- Rewards students who answer difficult questions correctly

**Implementation**:

```typescript
// Schema changes
testSection {
  scoringMode: "percentage" | "point-based" | "weighted"
}

// Algorithm
function calculateWeightedScore(testId: Id<"test">) {
  // After test completion, analyze success rates
  const questionStats = analyzeQuestionDifficulty(testId);

  // Assign weights: harder = more points
  for (const question of questions) {
    const difficulty = 1 - (successRate / 100); // 0.8 = hard, 0.2 = easy
    question.weight = 1 + (difficulty * 2); // Range: 1-3x
  }

  // Recalculate all scores
  recalculateScores(testId);
}
```

**UI Changes**:
- Add "Weighted" option to section scoring mode selector
- Show calculated weights in question list after test completion
- Display weight distribution graph in analytics

**Challenges**:
- Requires minimum number of participants for statistical validity
- Need to handle edge cases (all questions easy/hard)
- Recalculation needed when new participants complete test

**Estimated Effort**: 2-3 weeks

---

### 2. Advanced Partial Credit Strategies

#### 2a. Point-Per-Option for Multiple Choice

**Description**: Each option in a multiple-choice question has its own point value. Student gets sum of selected options.

**Use Case**: "What is the BEST solution?" questions where some answers are partially correct.

**Example**:
```typescript
Question: "What is the BEST solution?" (10 points total)
Options:
  A. "Perfect solution" (10 pts, isCorrect: true)
  B. "Good solution" (7 pts, isCorrect: false)  // Not "correct" but worth points
  C. "Acceptable solution" (4 pts, isCorrect: false)
  D. "Poor solution" (0 pts, isCorrect: false)

Student selects: B
Expected: 7 points (70%)
```

**Implementation**:
```typescript
// Schema
question.options = [{
  id: string,
  text: string,
  isCorrect: boolean,
  pointValue: number  // NEW: Individual option points
}]

// Auto-grading logic
function calculateMultipleChoiceScore(question, answer) {
  if (question.partialCreditStrategy === "point-per-option") {
    const score = answer.answerOptions.reduce((sum, optionId) => {
      const option = question.options.find(o => o.id === optionId);
      return sum + (option?.pointValue || 0);
    }, 0);

    return {
      autoScore: Math.min(score, question.pointValue),
      maxScore: question.pointValue
    };
  }
}
```

**UI Changes**:
- Add point value input for each option
- Show partial credit strategy selector
- Display point breakdown in results

**Estimated Effort**: 1-2 weeks

---

#### 2b. Fuzzy Matching for Text Questions

**Description**: Use Levenshtein distance to accept answers with typos or minor variations.

**Use Case**: Fill-in-the-blank questions where exact spelling shouldn't matter.

**Example**:
```
Expected: "photosynthesis"
Student answers:
- "photosynthesys" (1 char off) → 90% match → Auto-grade as correct
- "photosyntesis" (2 chars off) → 85% match → Flag for review
- "foto synthesis" (space + typo) → 70% match → Mark as wrong
```

**Implementation**:
```typescript
import { distance } from 'fastest-levenshtein';

function calculateTextScore(expectedAnswer: string, studentAnswer: string) {
  const normalizedExpected = expectedAnswer.toLowerCase().trim();
  const normalizedStudent = studentAnswer.toLowerCase().trim();

  const dist = distance(normalizedExpected, normalizedStudent);
  const maxLength = Math.max(normalizedExpected.length, normalizedStudent.length);
  const similarity = 1 - (dist / maxLength);

  if (similarity >= 0.9) {
    return { autoScore: maxScore, confidence: "high" };
  } else if (similarity >= 0.7) {
    return { autoScore: 0, needsReview: true, reason: "Close match" };
  } else {
    return { autoScore: 0 };
  }
}
```

**Configuration**:
```typescript
question {
  fuzzyMatchingEnabled: boolean,
  fuzzyMatchingThreshold: number  // 0.7 = 70% similarity required
}
```

**UI Changes**:
- Toggle for fuzzy matching on text questions
- Threshold slider (70-95%)
- Show similarity score in review interface

**Dependencies**:
- `fastest-levenshtein` npm package

**Estimated Effort**: 1 week

---

#### 2c. Proportional Partial Credit (Already Designed)

**Description**: For multiple-choice with multiple correct answers, award partial credit proportionally.

**Algorithm**:
```typescript
function calculateProportionalCredit(question, answer) {
  const correctIds = question.options.filter(o => o.isCorrect).map(o => o.id);
  const selected = answer.answerOptions;

  const correctSelected = selected.filter(id => correctIds.includes(id)).length;
  const incorrectSelected = selected.filter(id => !correctIds.includes(id)).length;

  const pointsPerCorrect = maxScore / correctIds.length;
  const penalty = incorrectSelected * pointsPerCorrect * 0.5; // 50% penalty

  const score = (correctSelected * pointsPerCorrect) - penalty;

  return Math.max(0, Math.min(score, maxScore));
}
```

**Status**: Algorithm designed, needs UI

**Estimated Effort**: 3-5 days

---

### 3. Additional Question Type Enhancements

#### 3a. Slider Scale Scoring

**Use Case**: Opinion questions where ranges have different point values.

**Example**:
```
Question: "How important is climate action?" (10 points)
Slider: 1-10

Scoring:
- 8-10: Full points (10)
- 5-7: Partial points (5)
- 1-4: Low points (2)
```

**Implementation**: Point range mapping configuration

**Estimated Effort**: 3-5 days

---

#### 3b. Matching Pairs Partial Credit

**Use Case**: Award points for each correct match.

**Example**:
```
5 pairs to match (10 points total)
Student gets 3/5 correct
Score: 6/10 (60%)
```

**Implementation**: Already supported via proportional scoring

**Estimated Effort**: 1-2 days (UI only)

---

### 4. Custom Scoring Rubrics

**Description**: Define custom rubrics for essay/open-ended questions.

**Use Case**: Standardized grading criteria for subjective answers.

**Example**:
```typescript
rubric = {
  criteria: [
    { name: "Clarity", maxPoints: 5 },
    { name: "Depth", maxPoints: 5 },
    { name: "Examples", maxPoints: 5 },
    { name: "Grammar", maxPoints: 5 },
  ],
  totalPoints: 20
}

// Grader assigns points per criterion
studentScore = {
  "Clarity": 4,
  "Depth": 3,
  "Examples": 5,
  "Grammar": 4,
  total: 16
}
```

**UI**: Multi-criteria grading interface

**Estimated Effort**: 2-3 weeks

---

## Open Questions for Discussion

These design decisions were deferred and should be revisited when implementing these features.

### Question 1: Partial Credit Model

**Which partial credit model should be default for multiple-choice?**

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

---

### Question 2: Negative Scores

**Should we allow negative scores on individual questions?**

**Examples**:
- Question with many wrong answers selected: -5 points
- Should clamp to 0? Or allow -5?
- Test total: 90 points - 5 points = 85, or clamp question to 0 = 90?

**Recommendation**: Clamp questions to 0, but show "penalty applied" in UI

---

### Question 3: Rounding

**How should we round fractional scores?**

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

---

### Question 4: Manual Override Behavior

**When grader manually scores, should system remember the auto-score?**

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

---

### Question 5: Grading UI

**Should organizer see auto-score before assigning manual score?**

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

## Implementation Priority

**When to implement these features:**

### High Priority (User Demand)
1. **Fuzzy text matching** - Most requested for fill-in-blank questions
2. **Point-per-option** - Needed for nuanced multiple choice
3. **Proportional partial credit** - Educational best practice

### Medium Priority (Nice to Have)
4. **Weighted scoring** - Requires statistical validity
5. **Custom rubrics** - Advanced use case

### Low Priority (Edge Cases)
6. **Slider scale scoring** - Rarely used
7. **Negative scoring** - Controversial, may never implement

---

## Success Metrics for Future Features

**How we'll know these features are successful:**

### Adoption Metrics
- % of organizers who enable partial credit
- % of tests using weighted scoring
- % of questions with fuzzy matching enabled

### Quality Metrics
- Reduction in manual grading time
- Increase in grading consistency
- Participant satisfaction with fairness

### Technical Metrics
- No performance degradation
- <1% false positives on fuzzy matching
- Weighted scores converge within 5 participants

---

## Related Documents

- **Main Implementation**: `../GRADING_SYSTEM_REFACTOR.md`
- **Project Roadmap**: `../ROADMAP.md`
- **Current Status**: `../PROJECT_STATUS.md`

---

**Last Updated**: 2025-11-10
**Status**: Archived for future implementation based on market demand
