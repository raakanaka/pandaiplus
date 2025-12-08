# E2E Test Cases

Comprehensive test case checklist for Evaly E2E testing. Organized by priority and feature area.

**Priority Levels:**
- **P0** - Critical: Core functionality that must work
- **P1** - Important: Key features that should be tested
- **P2** - Nice to have: Additional coverage

---

## P0 - Critical Tests

### 1. Authentication

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Login with email/password | User can login with valid credentials |
| [x] | Login redirects correctly | After login, redirects to /choose or /app |
| [x] | Protected routes | Unauthenticated users redirected to /login |
| [ ] | Logout | User can logout and session is cleared |

### 2. Organizer - Test Management

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Create new test | Organizer can create a new test |
| [ ] | Edit test title | Can update test title and description |
| [ ] | Add section | Can add a new section to test |
| [x] | Delete test | Can delete a test |
| [ ] | Duplicate test | Can duplicate an existing test |
| [x] | Filter tests | Can filter by status (all/active/draft/finished) |
| [x] | Search tests | Can search tests by name |

### 3. Organizer - Question Management

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Add multiple choice question | Can add MCQ with options |
| [x] | Add yes/no question | Can add binary question |
| [x] | Edit question text | Can update question content |
| [x] | Set correct answer | Can mark correct option(s) |
| [x] | Delete question | Can remove question from section |
| [x] | Reorder questions | Can drag to reorder questions |
| [x] | Add question options | Can add/remove answer options |

### 4. Organizer - Test Publishing

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Publish test | Can publish a draft test |
| [x] | Get shareable link | Published test has shareable URL |
| [x] | Status updates | Test status changes to active after publish |
| [x] | Unpublish test | Can unpublish/deactivate a test |

### 5. Participant - Test Taking

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Access test via link | Can open test from shared URL |
| [x] | View test info | See test title, description, duration before starting |
| [x] | Start test | Can begin test attempt |
| [x] | Answer MCQ (single) | Can select single answer |
| [x] | Answer MCQ (multiple) | Can select multiple answers |
| [x] | Answer yes/no | Can select yes or no |
| [x] | Navigate questions | Can move between questions |
| [x] | Flag for review | Can flag/unflag questions |
| [x] | View flagged questions | Can see list of flagged items |
| [x] | Submit test | Can submit completed test |
| [x] | View results | See results if immediate display enabled |

### 6. Auto-Grading

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | MCQ single graded | Single answer MCQ graded correctly |
| [x] | MCQ multiple graded | Multiple answer MCQ graded correctly |
| [x] | Yes/no graded | Binary questions graded correctly |
| [x] | Score calculation | Total score calculated correctly |
| [x] | Results in dashboard | Organizer sees graded results |

---

## P1 - Important Tests

### 7. Question Types - Choice

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Image choice - single | Can select single image option |
| [ ] | Image choice - multiple | Can select multiple image options |
| [ ] | Image zoom | Can zoom/preview image options |
| [ ] | Audio choice - single | Can select single audio option |
| [ ] | Audio choice - multiple | Can select multiple audio options |
| [ ] | Audio playback | Can play audio options |

### 8. Question Types - Input

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Text field - short | Can type short text answer |
| [ ] | Text field - long | Can type long text answer |
| [ ] | Text field - char limits | Min/max character limits enforced |
| [ ] | Fill in blank - single | Can fill single blank |
| [ ] | Fill in blank - multiple | Can fill multiple blanks |
| [ ] | File upload | Can upload file as answer |
| [ ] | File upload - size limit | Large files rejected |
| [ ] | Audio response - record | Can record audio answer |
| [ ] | Audio response - playback | Can replay recorded audio |
| [ ] | Video response - record | Can record video answer |
| [ ] | Video response - playback | Can replay recorded video |

### 9. Question Types - Scale & Ranking

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Likert scale - select | Can select scale option |
| [ ] | Likert scale - labels | Custom labels display correctly |
| [ ] | Slider scale - drag | Can drag slider to value |
| [ ] | Slider scale - min/max | Respects min/max bounds |
| [ ] | Ranking - reorder | Can drag items to reorder |
| [ ] | Ranking - auto-save | Order saved on change |
| [ ] | Ranking - grading exact | Exact match grading works |
| [ ] | Ranking - grading partial | Per-position grading works |

### 10. Manual Grading

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | View pending reviews | See list of ungraded submissions |
| [ ] | Grade text answer | Can assign score to text answer |
| [ ] | Override auto-grade | Can change auto-graded score |
| [ ] | Add feedback comment | Can add grading feedback |
| [ ] | Grade updates results | Participant score updates after grading |

### 11. Test Settings

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Set test duration | Test enforces time limit |
| [ ] | Set section duration | Section enforces time limit |
| [ ] | Schedule start time | Test activates at scheduled time |
| [ ] | Schedule end time | Test deactivates at scheduled time |
| [ ] | Result visibility - immediate | Results shown after submit |
| [ ] | Result visibility - hidden | Results hidden from participant |
| [ ] | Password protection | Password required to access test |
| [ ] | Shuffle questions | Questions randomized per participant |
| [ ] | Shuffle options | Answer options randomized |

### 12. Access Control

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Password - correct | Can access with correct password |
| [ ] | Password - incorrect | Rejected with wrong password |
| [ ] | Group restriction | Only group members can access |
| [ ] | Date restriction - before | Cannot access before start date |
| [ ] | Date restriction - after | Cannot access after end date |
| [ ] | Attempt limit | Cannot exceed max attempts |

### 13. Results & Analytics

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Results dashboard | View overall test analytics |
| [ ] | Participant list | See all participants and scores |
| [ ] | Individual results | View detailed submission |
| [ ] | Leaderboard | Rankings display correctly |
| [ ] | Question breakdown | Per-question performance stats |
| [ ] | Export results | Can export results data |

---

## P2 - Nice to Have

### 14. Question Library

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Create library question | Can create question in library |
| [ ] | Add to test | Can add library question to test |
| [ ] | Edit library question | Can edit question in library |
| [ ] | Delete library question | Can remove from library |
| [ ] | Search library | Can search questions |
| [ ] | Filter by type | Can filter by question type |

### 15. Organization Management

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | View settings | Can view org settings page |
| [ ] | Update org name | Can change organization name |
| [ ] | Invite member | Can send team invitation |
| [ ] | Accept invitation | New member can join |
| [ ] | Remove member | Can remove team member |
| [ ] | Change member role | Can update member permissions |

### 16. Notifications

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Participant join | Notification on new participant |
| [ ] | Test completion | Notification when test submitted |
| [ ] | Mark as read | Can mark notification read |
| [ ] | Mark all read | Can mark all as read |
| [ ] | Notification preferences | Can toggle notification types |

### 17. Edge Cases & Error Handling

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Test timeout | Auto-submit when time expires |
| [ ] | Section timeout | Move to next section on timeout |
| [ ] | Connection loss | Answers persist after reconnect |
| [ ] | Concurrent access | Multiple tabs handled correctly |
| [ ] | Large file upload | Handles large files gracefully |
| [ ] | Invalid test URL | Shows appropriate error |
| [ ] | Expired test | Shows test ended message |
| [ ] | Browser refresh | State preserved on refresh |

---

## Test File Mapping

Current test file structure:

```
e2e/
├── auth.setup.ts                    # Authentication setup
├── tests/
│   ├── auth.spec.ts                 # ✅ Authentication tests (8 tests)
│   ├── organizer/
│   │   ├── test-crud.spec.ts        # ✅ Test management (7 tests)
│   │   ├── questions.spec.ts        # ✅ Question management (8 tests)
│   │   ├── publishing.spec.ts       # ✅ Publishing flow (5 tests)
│   │   ├── results.spec.ts          # ✅ Results & auto-grading (12 tests)
│   │   ├── grading.spec.ts          # 🔲 Manual grading (P1)
│   │   └── settings.spec.ts         # 🔲 Test settings (P1)
│   ├── participant/
│   │   ├── test-taking.spec.ts      # ✅ Core test flow (13 tests, optional)
│   │   ├── question-types.spec.ts   # 🔲 All question types (P1)
│   │   └── access-control.spec.ts   # 🔲 Access restrictions (P1)
│   └── integration/
│       └── full-flow.spec.ts        # ✅ Complete flow (8 tests, no setup required)
└── fixtures/
    └── test-data.ts                 # 🔲 Test data helpers
```

**Total: 61 tests across 8 files**

---

## Implementation Order

Recommended order for implementing tests:

1. **Week 1**: P0 Authentication + Test Management
2. **Week 2**: P0 Question Management + Publishing
3. **Week 3**: P0 Test Taking + Auto-Grading
4. **Week 4**: P1 Question Types
5. **Week 5**: P1 Settings + Access Control + Grading
6. **Week 6**: P1 Results + P2 remaining

---

## Notes

- Tests should run against staging Convex deployment
- Use dedicated test account for authentication
- Create test fixtures for consistent test data
- Clean up test data after each test run when possible
