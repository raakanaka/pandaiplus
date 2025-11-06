# Participant-Side Duration Implementation Plan

## Context & Background

This document provides a complete implementation plan for the participant-side duration enforcement features. The organizer side has been fully implemented with section-based duration controls and stop reason tracking.

### What Has Been Completed (Organizer Side):
1. Test type field removed - tests now use section-based duration model
2. Each section can have an optional `duration` field (in minutes) - max time limit for that section
3. Backend validation ensures total section durations don't exceed test window
4. Organizers can set section durations via Edit Section dialog in questions page
5. Stop reason tracking when tests are cancelled/stopped

### Current Architecture:
- **Test Schema** (`convex/schemas/test.ts`):
  - `scheduledStartAt`: Test window start (timestamp)
  - `scheduledEndAt`: Test window end (timestamp)
  - `finishedAt`: When test was finished/stopped
  - `stoppedReason`: Why test was stopped

- **TestSection Schema** (`convex/schemas/testSection.ts`):
  - `duration`: Optional max time limit in minutes for this section

- **TestAttempt** (participant attempt tracking):
  - `testSectionId`: Which section this attempt is for
  - `startedAt`: When participant started this section
  - `finishedAt`: When participant finished/submitted
  - Each section has its own attempt record

### Key Principles:
1. **Single Section Test**: Only test-level timing matters (scheduledStartAt/scheduledEndAt)
2. **Multi-Section Test**: Each section can have optional duration, falls back to test-level schedule
3. **Duration is Max Time Limit**: It's the maximum time allowed, not a countdown that forces submission

## Implementation Requirements

### Phase 1: Backend Duration Enforcement

#### 1.1 Update TestAttempt Schema
**File**: `convex/schemas/testAttempt.ts` (or wherever testAttempt is defined)

Add field to track when section time limit expires:
```typescript
sectionTimeoutAt: v.optional(v.number()) // Timestamp when section duration expires
```

#### 1.2 Create Duration Validation Function
**File**: `convex/participant/testAttempt.ts` (or create new file `convex/participant/duration.ts`)

**Function**: `calculateSectionTimeoutAt(ctx, testSectionId, attemptStartTime)`
- Gets the section from DB
- If section has `duration` set:
  - Calculate: `attemptStartTime + (duration * 60 * 1000)` = timeout timestamp
  - Get the test's `scheduledEndAt`
  - If test has `scheduledEndAt`, return `Math.min(calculatedTimeout, scheduledEndAt)`
  - Otherwise return `calculatedTimeout`
- If section has no duration:
  - Return test's `scheduledEndAt` (or undefined if no test window)
- This becomes the `sectionTimeoutAt` value

**Edge Cases**:
- Section has duration but test has no window: Use section duration only
- Section has no duration and test has no window: No timeout (participant can take unlimited time)
- Section duration would exceed test window: Use test window end time
- Multiple sections with durations: Each calculated independently from their start time

#### 1.3 Update Start Attempt Mutation
**File**: `convex/participant/testAttempt.ts`

In the mutation that starts a test attempt:
- Calculate `sectionTimeoutAt` using the validation function
- Store it in the testAttempt record
- Return it to the frontend

**Validation on Start**:
- Check if test is finished: `test.finishedAt !== undefined` → throw error "Test has ended"
- Check if test window has ended: `now > test.scheduledEndAt` → throw error "Test window has closed"
- Check if test window hasn't started: `now < test.scheduledStartAt` → throw error "Test hasn't started yet"

#### 1.4 Create Auto-Finish Scheduled Function
**File**: `convex/internal/testAttempt.ts` (internal functions)

**Function**: `autoFinishAttempt(attemptId, reason)`
- Internal mutation that finishes a participant's attempt
- Sets `finishedAt` to current timestamp
- Optionally stores a `timeoutReason` field: "section_duration_exceeded" or "test_window_closed"
- Does NOT submit answers - participant keeps whatever they had answered
- Should be idempotent (safe to call multiple times)

**Edge Cases**:
- Attempt already finished: Do nothing, return success
- Participant submitted just before timeout: Do nothing, return success

#### 1.5 Schedule Auto-Finish on Attempt Start
**File**: `convex/participant/testAttempt.ts`

When starting an attempt:
- If `sectionTimeoutAt` exists:
  - Schedule `ctx.scheduler.runAt(sectionTimeoutAt, internal.testAttempt.autoFinishAttempt, { attemptId, reason: "duration_exceeded" })`
  - Store the job ID in testAttempt: `autoFinishJobId: v.optional(v.id("_scheduled_functions"))`
- Cancel previous job if participant restarts/continues (handle resume case)

#### 1.6 Handle Attempt Submission
**File**: `convex/participant/testAttempt.ts`

When participant submits:
- Set `finishedAt`
- Cancel the auto-finish job if it exists: `ctx.scheduler.cancel(attempt.autoFinishJobId)`
- Clear `autoFinishJobId` field

#### 1.7 Query for Time Remaining
**File**: `convex/participant/testAttempt.ts`

**Query**: `getAttemptTimeRemaining(attemptId)`
- Returns:
  ```typescript
  {
    sectionTimeoutAt: number | undefined,
    testEndAt: number | undefined,
    isExpired: boolean,
    reason?: "section_duration" | "test_window"
  }
  ```
- Frontend will use this to display countdown
- Calculate `isExpired` by comparing timestamps to `Date.now()`

### Phase 2: Frontend Duration Display & Warnings

#### 2.1 Create Countdown Timer Component
**File**: `src/components/participant/countdown-timer.tsx` (new file)

**Component**: `<CountdownTimer timeoutAt={number} onWarning={callback} onExpire={callback} />`

Features:
- Real-time countdown display: "2:30:45" (hours:minutes:seconds)
- Color coding:
  - Normal: default text color (more than 5 minutes remaining)
  - Warning: yellow/amber (5 minutes or less)
  - Critical: red (1 minute or less)
- Fire `onWarning` callback at 5 minutes remaining
- Fire `onExpire` callback when time reaches zero
- Smooth updates every second

**Edge Cases**:
- Handle browser tab inactive (countdown continues, fire callbacks on focus return if expired)
- Handle system time changes (detect and refetch server time)
- Handle negative time (already expired) - show "Time's up"

#### 2.2 Add Timer to Test Taking Page
**File**: Participant test-taking page component (wherever participant takes test)

**Location**: Fixed position, top-right or top-center of test taking UI

Display logic:
- If section has duration: Show "Section Time: [countdown]"
- If only test window: Show "Test Ends: [countdown]"
- If both, show the more restrictive (earlier) time
- Show appropriate icon (Clock, AlertTriangle, XCircle based on time remaining)

**Responsive**:
- Desktop: Full text with countdown
- Mobile: Icon + countdown only (compact)

#### 2.3 Warning Modal at 5 Minutes
**File**: Same test-taking page or create `src/components/participant/time-warning-modal.tsx`

**Modal Trigger**: When countdown reaches 5:00
- Show dialog: "5 minutes remaining!"
- Message: "You have 5 minutes left to complete this section. Make sure to review and submit your answers."
- Button: "Continue" (dismissible)
- Auto-dismiss after 10 seconds if not clicked
- Play sound notification (optional but nice)
- Don't show again if already shown (track in local state)

**Edge Cases**:
- Participant wasn't actively on page: Show modal immediately when they return
- Multiple warnings (test window + section duration): Show earliest one

#### 2.4 Time Expired Behavior
**File**: Test-taking page

When countdown reaches zero OR backend returns `isExpired: true`:
- Show full-screen overlay: "Time's Up!"
- Message: "Your time for this section has ended. Your answers have been automatically saved."
- Disable all input fields (read-only mode)
- Button: "Continue to Next Section" (if multi-section) or "View Results" (if last/only section)
- Auto-redirect after 5 seconds

**Edge Cases**:
- Participant tries to submit after expiry: Backend rejects, show friendly error
- Network offline when time expires: Show local timeout, sync with backend when online
- Participant on last question when time expires: Allow current typing to finish (1-2 second grace period)

#### 2.5 Section Lobby/Start Screen
**File**: `src/routes/(participant)/s.$testId.index.tsx` (the lobby page)

Before starting a section, show:
- Section title
- Number of questions
- **Time limit** (if duration is set): "Time Limit: 30 minutes" in a Badge or alert
- "Start Section" button

If resuming:
- Show time remaining: "You have 23 minutes remaining"
- Change button to "Resume Section"

**Edge Cases**:
- Test window ended while on lobby: Show "Test has ended" message
- Section time would exceed test window: Show "Section time limit: X minutes (or until test ends at HH:MM)"

### Phase 3: Multi-Section Navigation

#### 3.1 Section Completion Flow
**File**: Test-taking page and navigation logic

After finishing a section:
- If more sections remain:
  - Show completion message: "Section X completed!"
  - Button: "Continue to Next Section" → Navigate to next section's lobby
  - Do NOT auto-start next section
- If last section:
  - Show: "Test completed!"
  - Button: "View Results" → Navigate to results page

**Edge Cases**:
- All sections completed: Allow navigation back to view answers (read-only)
- Test window ends during multi-section test: Block starting new sections, allow finishing current

#### 3.2 Section Progress Indicator
**File**: Test-taking page header/sidebar

Display:
- Current section: "Section 2 of 4"
- Progress bar: Visual indicator of sections completed
- List of sections with status:
  - ✓ Completed sections (green checkmark)
  - → Current section (highlighted)
  - ○ Upcoming sections (grayed out)

**No Backward Navigation**: Participants cannot go back to previous sections once submitted

#### 3.3 Test Window Override
**File**: Backend and frontend

If test window ends (`test.scheduledEndAt` passes):
- Backend: Stop accepting new section starts
- Backend: Auto-finish any active attempts (same as section duration timeout)
- Frontend: Show message: "Test window has closed"
- Frontend: If on last question when window closes, allow final submission (3-second grace period)

### Phase 4: Edge Cases & Error Handling

#### 4.1 Browser Refresh / Tab Close
**Strategy**: Use testAttempt records as source of truth

- On page load: Query backend for active attempt
- If active attempt exists and not finished:
  - Resume from where they left off
  - Recalculate remaining time from `sectionTimeoutAt`
- If attempt finished by backend (timeout): Show time expired message

**Warn before closing**:
```typescript
window.onbeforeunload = (e) => {
  if (hasUnsavedChanges) {
    e.preventDefault();
    return "You have an active test. Are you sure you want to leave?";
  }
};
```

#### 4.2 Network Interruption
**Strategy**: Optimistic local state + background sync

- Continue local countdown timer
- Queue answer saves locally
- Show connection status indicator (offline badge)
- When connection returns: Sync queued answers
- Check server time and `isExpired` status
- If expired on server: Force expire UI

#### 4.3 Clock Synchronization
**Problem**: Client clock might be wrong

**Solution**: Use server timestamps
- Store `serverTimeOffset` on first load: `serverTime - clientTime`
- Apply offset to all countdown calculations
- Refresh offset periodically (every 5 minutes)

#### 4.4 Concurrent Active Attempts
**Problem**: Participant has multiple tabs/devices

**Solution**: Backend enforcement
- Check for active attempt before starting new one
- Query: "You have an active attempt in another tab/device. Continue that attempt?"
- Options: "Resume" (navigate to active attempt) or "Cancel Previous" (finish old, start new)
- Use presence/heartbeat system to detect stale attempts

#### 4.5 Section Duration Exceeds Test Window
**Already Handled**: Backend uses `Math.min(sectionTimeout, testWindowEnd)`

Display to participant:
- "This section has a 60-minute limit, but the test ends in 45 minutes"
- Show effective time: "You have 45 minutes for this section"

#### 4.6 No Duration / Unlimited Time
**Display**:
- If section has no duration and test has no window: Show "No time limit"
- Still allow manual submission
- No countdown timer needed

#### 4.7 Test Stopped Mid-Attempt
**Backend**: When organizer stops test
- Auto-finish all active attempts via scheduled job or immediate mutation
- Set `finishedAt` and optional `stoppedReason` from test

**Frontend**: Poll or listen for test status
- If test becomes finished while participant is active:
  - Show overlay: "This test has been stopped by the organizer"
  - If `test.stoppedReason` exists: Display it
  - Disable inputs
  - Button: "Exit Test"

#### 4.8 Grace Period for Final Answer
**Behavior**: When time expires while typing

- Detect if participant is actively typing (input has focus)
- Give 2-3 second grace period after timeout
- Save current answer state
- Then enforce timeout

### Phase 5: Analytics & Monitoring (Optional but Recommended)

#### 5.1 Track Timeout Events
**Backend**: Create analytics table or add to testAttempt

Track:
- How many attempts timed out (vs submitted)
- Average time used per section
- How many hit the 5-minute warning
- Section completion rates

#### 5.2 Organizer Dashboard
**File**: Organizer monitor/results pages

Display:
- Number of active participants
- Number who timed out vs submitted
- Average time per section
- If test was stopped: Show `stoppedReason` in results summary

### Phase 6: Testing Checklist

#### Unit Tests (Backend)
- ✓ calculateSectionTimeoutAt with various scenarios
- ✓ Start attempt with duration validation
- ✓ Auto-finish scheduled function
- ✓ Job cancellation on submission
- ✓ Time calculation with test window constraints

#### Integration Tests (Backend)
- ✓ Start → submit workflow
- ✓ Start → timeout workflow
- ✓ Multi-section navigation
- ✓ Test window end during active attempt

#### E2E Tests (Frontend + Backend)
- ✓ Timer displays correctly
- ✓ Warning modal appears at 5 minutes
- ✓ Timeout enforces read-only mode
- ✓ Browser refresh resumes attempt
- ✓ Network interruption recovery
- ✓ Multi-section flow
- ✓ Test stopped by organizer

### Implementation Order Recommendation

1. **Start with Backend (Phase 1)**: Get duration enforcement working
2. **Basic Frontend (Phase 2.1-2.2)**: Show countdown timer
3. **Warnings & Expiry (Phase 2.3-2.4)**: Handle timeout scenarios
4. **Multi-Section (Phase 3)**: If needed for your use case
5. **Edge Cases (Phase 4)**: Harden against real-world issues
6. **Polish (Phase 5)**: Analytics and monitoring

### Key Files to Modify/Create

**Backend**:
- `convex/schemas/testAttempt.ts` - Add sectionTimeoutAt, autoFinishJobId
- `convex/participant/testAttempt.ts` - Start, submit, time remaining queries
- `convex/internal/testAttempt.ts` - Auto-finish scheduled function
- `convex/participant/duration.ts` (new) - Duration calculation utilities

**Frontend**:
- `src/components/participant/countdown-timer.tsx` (new) - Reusable timer component
- `src/components/participant/time-warning-modal.tsx` (new) - 5-min warning
- `src/routes/(participant)/s.$testId.$attemptId.tsx` - Test taking page (add timer, handle expiry)
- `src/routes/(participant)/s.$testId.index.tsx` - Lobby page (show duration info)
- `src/hooks/use-test-timer.ts` (new) - Custom hook for timer logic and server sync

### Success Criteria

- ✓ Participant sees countdown timer when section/test has time limit
- ✓ Warning appears at 5 minutes remaining
- ✓ Attempt auto-finishes when time expires
- ✓ Answers are saved before timeout
- ✓ Read-only mode after timeout
- ✓ Multi-section tests work with per-section durations
- ✓ Test window end overrides section durations
- ✓ Browser refresh doesn't lose progress
- ✓ Network interruptions are handled gracefully
- ✓ Organizer can see timeout analytics

## Final Notes

- Prioritize organizer-side over participant-side based on user feedback
- Current participant code is outdated - you may need to refactor significantly
- Focus on the happy path first, then add edge case handling
- Test thoroughly with multiple timezones and system clock changes
- Consider adding feature flags for gradual rollout
- Document all duration-related fields in schema comments

Good luck with the implementation! 🚀
