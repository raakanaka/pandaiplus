# Error Codes Reference

This document catalogs all ConvexError instances in the backend with their recommended display types.

## Error Display Types

| Type | When to Use | Example |
|------|-------------|---------|
| `dialog` | Limit exceeded, requires action, important decision | "Active tests limit reached" |
| `toast` | Standard errors, quick acknowledgment | "Not found", "Unauthorized" |
| `banner` | Persistent warning (not used currently) | - |
| `none` | Silent/internal errors | Log only |

## Usage in Backend

```typescript
// Dialog error (with action)
throw new ConvexError({
  message: "You've reached the maximum of 3 active tests...",
  code: "ACTIVE_TESTS_LIMIT_EXCEEDED",
  display: "dialog",
  title: "Active Tests Limit Reached",
  action: "Upgrade Plan",
  redirect: "/app/settings?tab=billing",
});

// Toast error (simple)
throw new ConvexError({
  message: "Test not found",
});
// Auto-detected as toast based on message
```

---

## Dialog Errors (Require User Action)

These errors display a dialog with action button.

| Code | File | Function | Message | Action |
|------|------|----------|---------|--------|
| `ACTIVE_TESTS_LIMIT_EXCEEDED` | organizer/test.ts | publishTest | "You've reached the maximum of X active tests..." | Upgrade Plan |
| `SCHEDULED_TESTS_OVERLAP_LIMIT_EXCEEDED` | organizer/test.ts | publishTest | "This schedule conflicts with X other test(s)..." | Upgrade Plan |
| `MEMBERS_LIMIT_REACHED` | organizer/invitation.ts | createInvitation | "Your team has reached the maximum of X member(s)..." | Upgrade Plan |
| `CONCURRENT_PARTICIPANTS_LIMIT_REACHED` | participant/testAttempt.ts | start | "This test is currently at capacity..." | - |
| `USAGE_LIMIT_EXCEEDED` | ai/questionGenerator.ts | generateQuestions | "Monthly AI question generation limit reached..." | Upgrade Plan |
| `USAGE_LIMIT_EXCEEDED` | ai/questionGenerator.ts | refineQuestions | "Monthly AI question generation limit reached..." | Upgrade Plan |
| `USAGE_LIMIT_EXCEEDED` | common/usage.ts | requireUsageLimit | "Monthly X limit reached..." | Upgrade Plan |
| `REGRADE_REQUIRED` | organizer/question.ts | update | "Changing options will affect X grades..." | Confirm |
| `SCORING_MODE_LOCKED` | organizer/testSection.ts | update | "Cannot change scoring mode while test has active attempts..." | - |
| `DURATION_LOCKED` | organizer/testSection.ts | update | "Cannot change duration - test has started..." | - |
| `SECTION_DURATION_EXCEEDS_WINDOW` | organizer/test.ts | publishTest | "Cannot publish test: Total section duration exceeds window..." | - |

---

## Toast Errors (Standard Acknowledgment)

### Authentication Errors

| File | Function | Message |
|------|----------|---------|
| participant/testSession.ts | createOrUpdate | "Unauthorized" |
| participant/testSession.ts | enterPassword | "Unauthorized" |
| participant/testAttempt.ts | start | "Unauthorized" |
| participant/testAttemptAnswer.ts | setAnswer | "Unauthorized" |
| participant/testAttemptAnswer.ts | toggleFlag | "Unauthorized" |
| organizer/question.ts | create | "Unauthorized" |
| organizer/question.ts | createInitialQuestions | "Unauthorized" |
| organizer/question.ts | getAll | "Unauthorized" |
| organizer/question.ts | changeOrder | "Unauthorized" |
| organizer/question.ts | update | "Unauthorized" |
| organizer/question.ts | getAffectedGradesCount | "Unauthorized" |
| organizer/question.ts | deleteById | "Unauthorized" |
| organizer/questionLibrary.ts | create | "Unauthorized" |
| organizer/questionLibrary.ts | getAll | "Unauthorized" |
| organizer/questionLibrary.ts | update | "Unauthorized" |
| organizer/questionLibrary.ts | deleteById | "Unauthorized" |
| organizer/questionLibrary.ts | addQuestion | "Unauthorized" |
| organizer/questionLibrary.ts | duplicateQuestionsToSection | "Unauthorized" |
| organizer/grading.ts | gradeAnswer | "Unauthorized" |
| organizer/organization.ts | getOrganizationMembers | "Not authenticated" |
| organizer/organization.ts | switchOrganization | "Not authenticated" |
| organizer/organization.ts | updateOrganization | "Not authenticated" |
| organizer/profile.ts | updateProfile | "Not authenticated" |
| organizer/profile.ts | generateProfileImageUploadUrl | "Not authenticated" |
| organizer/dashboard.ts | various | "Not authenticated" |
| common/permissions.ts | requireAuth | "Not authenticated" |
| common/storage.ts | checkUpload | "Not authenticated" |

### Not Found Errors

| File | Function | Message |
|------|----------|---------|
| participant/testSession.ts | enterPassword | "Test session not found" |
| participant/testSession.ts | enterPassword | "Test not found" |
| participant/testAttempt.ts | start | "Test section not found" |
| participant/testAttempt.ts | start | "Test not found" |
| participant/testAttemptAnswer.ts | setAnswer | "Test attempt not found" |
| participant/testAttemptAnswer.ts | setAnswer | "Test not found" |
| participant/testAttemptAnswer.ts | setAnswer | "Question not found" |
| participant/testAttemptAnswer.ts | toggleFlag | "Test attempt not found" |
| organizer/test.ts | createTest | "User not found" |
| organizer/test.ts | duplicateTest | "Test not found" |
| organizer/testSection.ts | remove | "Section not found" |
| organizer/testSection.ts | update | "Section not found" |
| organizer/testSection.ts | update | "Test not found" |
| organizer/grading.ts | gradeAnswer | "Answer not found" |
| organizer/grading.ts | gradeAnswer | "Question not found" |
| organizer/grading.ts | gradeAnswer | "Test section not found" |
| organizer/grading.ts | gradeAnswer | "Attempt not found" |
| organizer/invitation.ts | acceptInvitation | "Invitation not found" |
| organizer/dashboard.ts | various | "User not found" |
| organizer/dashboard.ts | various | "No organization selected" |
| organizer/dashboard.ts | various | "No organizer found" |
| ai/questionGenerator.ts | refineQuestions | "Thread not found" |
| ai/questionGenerator.ts | refineQuestions | "Agent thread not found" |

### Permission Errors

| File | Function | Message |
|------|----------|---------|
| organizer/test.ts | deleteTest | "You are not allowed to delete this test" |
| organizer/test.ts | updateTest | "You are not allowed to update this test" |
| organizer/test.ts | toggleUseSectionDurations | "You are not allowed to update this test" |
| organizer/test.ts | duplicateTest | "You are not allowed to duplicate this test" |
| organizer/test.ts | publishTest | "You are not allowed to publish this test" |
| organizer/test.ts | updateTestSchedule | "You are not allowed to update this test schedule" |
| organizer/test.ts | stopTest | "You are not allowed to stop this test" |
| organizer/testSection.ts | create | "You are not allowed to create a section for this test" |
| organizer/organization.ts | getOrganizationMembers | "Not authorized to view this organization's members" |
| organizer/organization.ts | switchOrganization | "Not a member of this organization" |
| organizer/organization.ts | updateOrganization | "Only organization owners can update organization details" |
| common/permissions.ts | requireOrganizationMember | "Not a member of this organization" |
| common/permissions.ts | requireOrganizationOwner | "Only organization owners can perform this action" |
| common/permissions.ts | requireCanManageOrganization | "Only organization owners and admins can perform this action" |

### Validation Errors

| File | Function | Message |
|------|----------|---------|
| participant/testSession.ts | enterPassword | "Incorrect password" |
| participant/testAttempt.ts | start | "Incorrect password" |
| organizer/invitation.ts | createInvitation | "Invalid email address" |
| organizer/invitation.ts | createInvitation | "This user is already a member of the organization" |
| organizer/invitation.ts | createInvitation | "An invitation for this email is already pending" |
| organizer/invitation.ts | acceptInvitation | "User email not found" |
| organizer/testSection.ts | update | "Duration must be a positive number" |
| organizer/grading.ts | gradeAnswer | "Score must be between 0 and X" |
| organizer/profile.ts | generateProfileImageUploadUrl | "Invalid file type..." |
| organizer/test.ts | publishTest | "Scheduled start time is required when scheduling" |
| organizer/test.ts | publishTest | "Cannot schedule test to start in the past" |
| organizer/test.ts | publishTest | "Cannot schedule test to end in the past" |
| organizer/test.ts | publishTest | "End time must be after start time" |
| organizer/test.ts | publishTest | "Invalid start option or missing scheduled start time" |
| organizer/test.ts | updateTestSchedule | "Cannot schedule test to end in the past" |

### Test Access Errors (Participant)

| File | Function | Message |
|------|----------|---------|
| participant/testAttempt.ts | start | "This test is scheduled to start at X. Please come back..." |
| participant/testAttempt.ts | start | "This test has ended and is no longer accepting responses." |
| participant/testAttempt.ts | start | "This test has been stopped by the organizer..." |
| participant/testAttempt.ts | start | "This test is not published yet." |
| participant/testAttempt.ts | start | "User not found or email missing" |
| participant/testAttempt.ts | start | "You are not authorized to access this test" |
| participant/testAttempt.ts | start | "Only users with email domains X can access this test" |
| participant/testAttempt.ts | start | "Your IP address is not authorized to access this test" |
| participant/testAttemptAnswer.ts | setAnswer | "This test attempt has already been submitted" |
| participant/testAttemptAnswer.ts | setAnswer | "Time expired. This section's duration has ended..." |
| participant/testAttemptAnswer.ts | setAnswer | "This test has been stopped by the organizer..." |
| participant/testAttemptAnswer.ts | setAnswer | "This test has ended and is no longer accepting responses." |
| participant/testAttemptAnswer.ts | setAnswer | "This question has been removed" |
| participant/testAttemptAnswer.ts | toggleFlag | "This test attempt has already been submitted" |

---

## Silent Errors (Internal)

These errors are logged but not shown to users.

| File | Function | Message |
|------|----------|---------|
| organizer/test.ts | createTest | "Organization or organizer not found" |
| organizer/testSection.ts | remove | "Section already deleted" |
| organizer/billing.ts | incrementUsageInternal | "Invalid usage type: X" |
| organizer/profile.ts | createInitialOrganization | "Failed to create organization" |
| organizer/profile.ts | createInitialOrganization | "Failed to create organizer" |
| participant/testAttempt.ts | start | "Failed to create test attempt" |
| common/usage.ts | getOrCreateMonthlyUsage | "Failed to create usage record" |
| common/storage.ts | getCdnUrl | "R2_CDN_URL environment variable is not set" |
| common/email.ts | sendEmail | "Failed to send email: X" |
| ai/questionGenerator.ts | generateQuestionsBackground | "Failed to generate questions" |
| ai/questionGenerator.ts | refineQuestionsBackground | "Failed to refine questions" |

---

## Error Code Naming Convention

```
{CATEGORY}_{SPECIFIC}_{TYPE}

Categories:
- ACTIVE_TESTS_*
- SCHEDULED_TESTS_*
- MEMBERS_*
- CONCURRENT_PARTICIPANTS_*
- USAGE_*
- AUTH_*
- NOT_FOUND_*
- VALIDATION_*
- PERMISSION_*

Types:
- EXCEEDED / REACHED - Limit errors
- ERROR - General errors
- REQUIRED - Action required
- LOCKED - Cannot modify
```
