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

### 7. Question Types - Organizer

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Open Add Question drawer | Can open question type selector |
| [x] | Add Multiple Choice | Can add MCQ question |
| [x] | Add Yes/No | Can add yes/no question |
| [x] | Add Text Field | Can add text input question |
| [x] | Add Fill in the Blank | Can add fill-blank question |
| [x] | Add Likert Scale | Can add likert scale question |
| [x] | Add Ranking | Can add ranking question |
| [x] | Image Choice option | Image choice available in drawer |
| [x] | Audio Choice option | Audio choice available in drawer |
| [x] | Media response options | Audio/video/file upload available |
| [x] | Scale options | Likert/slider scale available |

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

### 10. Manual Grading & Results

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Access results page | Can navigate to results page |
| [x] | Overview stats cards | Can see participants, avg score, completion stats |
| [x] | Leaderboard/Breakdown tabs | View toggle buttons visible |
| [x] | Switch to Breakdown view | Can switch between views |
| [x] | Search participants | Search input functional |
| [x] | Sorting options | Sort dropdown with options |
| [x] | Empty state or table | Shows appropriate content |
| [x] | Breakdown legend | Legend shows correct/wrong/needs review |
| [ ] | Grade text answer | Can assign score to text answer |
| [ ] | Override auto-grade | Can change auto-graded score |
| [ ] | Add feedback comment | Can add grading feedback |

### 11. Test Settings

| Status | Test Case | Description |
|--------|-----------|-------------|
| [ ] | Set test duration | Test enforces time limit |
| [ ] | Set section duration | Section enforces time limit |
| [ ] | Schedule start time | Test activates at scheduled time |
| [ ] | Schedule end time | Test deactivates at scheduled time |
| [x] | Result visibility - toggle | Can toggle result visibility setting |
| [x] | Shuffle settings visible | Shuffle questions/options settings display |
| [x] | Edit test title | Can edit test title from settings |
| [x] | Delete test option | Delete test option visible with confirmation |
| [x] | Settings page access | Can navigate to and view settings page |

### 12. Access Control

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | Share page access | Can access share/access page |
| [x] | Access type options | Can see public/private access options |
| [x] | QR code visible | QR code for test displayed |
| [x] | Shareable link | Can see and copy shareable link |
| [x] | Password protection visible | Password protection option shown |
| [x] | Password toggle | Can toggle password protection |
| [x] | Restrictions section | Can see restrictions section |
| [x] | Password - correct | Can access with correct password |
| [x] | Password - incorrect | Rejected with wrong password |
| [x] | Password form visible | Participant sees password form |
| [x] | Invalid test URL | Shows error for invalid test ID |
| [x] | Unpublished test | Draft test not accessible to participants |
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
| [x] | Access question banks page | Can navigate to question banks |
| [x] | See search input | Search input visible |
| [x] | Create Bank button | Create Bank button visible |
| [x] | Import button | Import button visible |
| [x] | Navigate to create page | Can go to create question bank page |
| [x] | Create page options | Create from Scratch and Import options visible |
| [x] | Open create dialog | Dialog opens when clicking Create from Scratch |
| [x] | Create question bank | Can create a new question bank |
| [x] | Search question banks | Search functionality works |
| [x] | Empty state or table | Shows appropriate content |
| [ ] | Add to test | Can add library question to test |
| [ ] | Edit library question | Can edit question in library |
| [ ] | Delete library question | Can remove from library |

### 15. Organization Management

| Status | Test Case | Description |
|--------|-----------|-------------|
| [x] | View settings | Can view org settings page |
| [x] | See settings tabs | General, Billing, Members, Notifications tabs visible |
| [x] | Organization profile | General tab shows organization profile section |
| [x] | Organization name input | Can see organization name field |
| [x] | Organization type select | Can see organization type dropdown |
| [x] | Danger zone | Can see danger zone with Leave Organization |
| [x] | Navigate to Members tab | Can switch to Members tab |
| [x] | Team members section | Members tab shows team members |
| [x] | Invite members section | Can see invite members form |
| [x] | Navigate to Billing tab | Can switch to Billing tab |
| [x] | Navigate to Notifications tab | Can switch to Notifications tab |
| [ ] | Update org name | Can change organization name |
| [ ] | Invite member | Can send team invitation |
| [ ] | Accept invitation | New member can join |
| [ ] | Remove member | Can remove team member |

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
│   │   ├── results.spec.ts          # ✅ Results & auto-grading (6 tests)
│   │   ├── settings.spec.ts         # ✅ Test settings (9 tests)
│   │   ├── access-control.spec.ts   # ✅ Access control (10 tests)
│   │   ├── grading.spec.ts          # ✅ Results & grading UI (10 tests)
│   │   ├── question-types.spec.ts   # ✅ Question types (14 tests)
│   │   ├── question-library.spec.ts # ✅ Question library (10 tests)
│   │   └── organization.spec.ts     # ✅ Organization management (11 tests)
│   ├── participant/
│   │   └── access-control.spec.ts   # ✅ Participant access (8 tests)
│   └── integration/
│       └── full-flow.spec.ts        # ✅ Complete flow (8 tests)
└── fixtures/
    └── test-helpers.ts              # ✅ Test helpers (createTestAndGetId)
```

**Total: ~119 tests across 13 files**

---

## Implementation Progress

**Completed:**
- P0 Authentication tests
- P0 Test Management tests
- P0 Question Management tests
- P0 Publishing tests
- P0 Test Taking tests (via full-flow integration)
- P0 Auto-Grading tests
- P1 Test Settings tests
- P1 Access Control tests (organizer UI)
- P1 Results & Grading UI tests
- P1 Question Types tests (organizer side)
- P1 Access Control tests (participant validation)
- P2 Question Library tests
- P2 Organization Management tests

**Remaining:**
- P1 Manual grading workflow (requires participant submissions)
- P2 Notifications
- P2 Edge Cases

---

## Notes

- Tests should run against staging Convex deployment
- Use dedicated test account for authentication
- Create test fixtures for consistent test data
- Clean up test data after each test run when possible
