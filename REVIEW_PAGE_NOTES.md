# Review Page - Design & Implementation Notes

## Overview
The Review page allows organizers to manually review and grade participant submissions, especially for subjective questions that require human evaluation.

## Core Purpose
- Manual grading of open-ended/essay questions
- Review and verify automated grading
- Add feedback and comments to individual answers
- Adjust scores when needed
- Export detailed review reports

## Key Features

### 1. Participant Selection
- **List View**: Show all participants who have completed the test
- **Filtering**:
  - By completion status (completed, in-progress)
  - By grading status (graded, ungraded, partially graded)
  - By score range
  - By name/email search
- **Sorting**: By name, score, submission time, grading status
- **Bulk Actions**: Select multiple participants for batch operations

### 2. Question-by-Question Review
- **Navigation**: Easy navigation between questions
- **Question Display**: Show the question text, type, and point value
- **Answer Display**:
  - For multiple choice: Show selected options vs correct options
  - For essay/open-ended: Show text response in a readable format
  - For file uploads: Display uploaded files inline or as download links
- **Grading Interface**:
  - Input field for manual score entry
  - Quick score buttons (0%, 25%, 50%, 75%, 100%)
  - Option to mark as "Needs Review"
  - Comments/feedback textarea per answer

### 3. Side-by-Side Comparison
- **Split View**:
  - Left: Question & correct answer/rubric
  - Right: Participant's answer
- **Rubric Display**: If available, show grading rubric inline
- **Reference Material**: Display any reference materials or attachments

### 4. Grading Workflow
- **Progressive Grading**: Grade one participant at a time, question by question
- **Batch Grading**: Grade same question across all participants
- **Auto-save**: Automatically save grades and comments as they're entered
- **Status Tracking**: Track which questions have been reviewed/graded

### 5. Feedback System
- **Per-Question Feedback**: Add comments to individual answers
- **Overall Feedback**: Add general comments for the entire submission
- **Feedback Templates**: Quick insert common feedback phrases
- **Rich Text Editor**: Support formatted text in feedback

### 6. Analytics & Statistics
- **Grading Progress**: Show how many submissions are graded vs pending
- **Time Tracking**: Track time spent grading each submission
- **Inter-rater Reliability**: If multiple graders, show consistency metrics
- **Question Statistics**: Average score per question, completion rate

### 7. Export & Reports
- **Detailed Reports**: Export full review with all feedback
- **Grading Summary**: Export grades without detailed feedback
- **Per-Participant Reports**: Individual reports for each participant
- **Formats**: PDF, CSV, Excel

## UI/UX Considerations

### Layout Options

#### Option A: Three-Panel Layout
```
┌─────────────┬──────────────────┬─────────────┐
│             │                  │             │
│ Participant │   Question &     │  Grading    │
│    List     │     Answer       │   Panel     │
│             │                  │             │
└─────────────┴──────────────────┴─────────────┘
```

#### Option B: Main Panel with Sidebar
```
┌──────────────────────────────┬──────────────┐
│                              │              │
│   Question & Answer          │  Participant │
│   (Full width)               │    List      │
│                              │  (Sidebar)   │
│                              │              │
│   Grading Controls           │              │
│                              │              │
└──────────────────────────────┴──────────────┘
```

#### Option C: Modal-Based (Recommended for MVP)
- Main page: List of participants with grading status
- Click participant: Opens modal/drawer with full review interface
- Simpler to implement, familiar UX pattern

### Navigation Patterns
- **Question Navigation**:
  - Previous/Next buttons
  - Question grid/tabs at top
  - Keyboard shortcuts (← → arrows)
- **Participant Navigation**:
  - Previous/Next participant buttons
  - Dropdown/search to jump to specific participant
  - Keyboard shortcuts (Alt+← Alt+→)

### Visual Feedback
- **Color Coding**:
  - Green: Correct/Full points
  - Yellow: Partial credit
  - Red: Incorrect/Zero points
  - Gray: Not yet graded
- **Progress Indicators**: Show grading progress for each participant
- **Badges**: Show status badges (Graded, Pending, Flagged)

## Data Structure

### Backend Requirements

```typescript
// Grading record
interface QuestionGrade {
  questionId: Id<"question">;
  participantId: Id<"users">;
  testAttemptId: Id<"testAttempt">;
  testAttemptAnswerId: Id<"testAttemptAnswer">;

  // Grading data
  manualScore?: number;        // Score assigned by grader
  autoScore?: number;          // Score from automatic grading
  finalScore: number;          // The score that counts
  maxScore: number;            // Total possible points

  // Feedback
  feedback?: string;           // Grader's comments
  feedbackHtml?: string;       // Rich text feedback

  // Metadata
  gradedBy?: Id<"users">;      // Who graded it
  gradedAt?: number;           // When it was graded
  lastModifiedBy?: Id<"users">; // Who last modified
  lastModifiedAt?: number;     // When last modified

  // Flags
  needsReview: boolean;        // Flagged for second review
  isOverridden: boolean;       // Manual score overrides auto score

  createdAt: number;
  updatedAt: number;
}

// Grading session (optional - for tracking)
interface GradingSession {
  graderId: Id<"users">;
  testId: Id<"test">;
  startedAt: number;
  endedAt?: number;
  questionsGraded: number;
  participantsGraded: number;
}
```

### Convex Queries Needed

1. **getParticipantsForReview**
   - Get all participants with their grading status
   - Include: name, email, submission time, graded/total questions
   - Filter by grading status, score range

2. **getParticipantSubmission**
   - Get full submission for a participant
   - Include: all answers, questions, current grades
   - Include: feedback, grader info

3. **getQuestionForReview**
   - Get specific question with all participant answers
   - Useful for batch grading same question

4. **getGradingProgress**
   - Get overall grading progress for the test
   - Return: graded count, pending count, total count

### Convex Mutations Needed

1. **gradeAnswer**
   - Update grade and feedback for a specific answer
   - Handle both manual scoring and feedback

2. **bulkGradeAnswers**
   - Grade multiple answers at once
   - Useful for batch operations

3. **flagForReview**
   - Mark answer as needing review
   - Add reason/notes

4. **publishGrades**
   - Finalize and publish grades to participants
   - Send notification emails

5. **exportGrades**
   - Generate export data for grades and feedback
   - Return formatted data for CSV/PDF export

## Implementation Priority

### Phase 1: MVP (Essential Features)
1. Participant list with grading status
2. Basic review interface (modal-based)
3. Manual score entry per question
4. Text feedback per question
5. Auto-save grades
6. Navigation between participants

### Phase 2: Enhanced Features
1. Batch grading (grade same question for all)
2. Rich text editor for feedback
3. Feedback templates
4. Keyboard shortcuts
5. Grading statistics

### Phase 3: Advanced Features
1. Rubric display and integration
2. Multiple graders/reviewers
3. Export detailed reports
4. File preview for uploaded answers
5. Video/audio answer playback
6. Plagiarism detection integration

## Integration Points

### With Existing Pages
- **Results Page**: Link to review from participant details
- **Monitor Page**: Quick link to review in-progress submissions
- **Settings Page**: Configure review/grading options

### With Backend
- **testAttemptAnswer**: Read participant answers
- **question**: Get question details and correct answers
- **testAttempt**: Get submission metadata
- **New table needed**: Store manual grades and feedback

## Edge Cases to Handle

1. **Concurrent Grading**: Multiple graders working on same submission
2. **Grade Changes**: Handle updates to grades after initial grading
3. **Question Changes**: What if questions are modified after submission?
4. **Deleted Participants**: Handle soft-deleted participants
5. **Partial Submissions**: Grade incomplete submissions
6. **Time Limits**: Handle time-based restrictions on grading
7. **Anonymous Grading**: Option to hide participant names during grading

## Security Considerations

1. **Authorization**: Only test owners/graders can access review page
2. **Audit Trail**: Log all grading actions (who, what, when)
3. **Grade Finalization**: Lock grades after publishing to prevent tampering
4. **Access Control**: Limit review to authorized users only
5. **Data Privacy**: Handle sensitive submission data appropriately

## Future Enhancements

1. **AI-Assisted Grading**: Use AI to suggest grades for essays
2. **Peer Review**: Allow participants to review each other
3. **Mobile Grading**: Responsive design for tablet/mobile grading
4. **Collaborative Grading**: Multiple graders with moderation
5. **Voice Feedback**: Record audio feedback for answers
6. **Video Feedback**: Record video explanations
7. **Calibration Mode**: Help graders align on scoring standards
8. **Grade Distribution**: Visualize grade distributions
9. **Grading Analytics**: Track grader performance and consistency

## Notes

- Focus on user efficiency - grading can be time-consuming
- Provide clear visual feedback on grading status
- Make keyboard navigation a priority for power users
- Consider accessibility (screen readers, keyboard-only navigation)
- Keep the interface clean - lots of information to display
- Auto-save frequently to prevent data loss
- Provide undo/redo functionality for grade changes
- Consider mobile experience for on-the-go grading
