# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Development Commands

```bash
# Development
bun install          # Install dependencies
bun run dev          # Start local development server (Vite)
npx convex dev       # Start Convex backend development server

# Testing
bun run test         # Run test suite with Vitest
bun run test -- path/to/test.spec.tsx  # Run a specific test file

# Building & Production
bun run build        # Create production build
bun run preview      # Preview production build locally
bun run typecheck    # Type checking with TypeScript
bun run deploy       # Build, generate sitemap, and deploy to Cloudflare

# Convex Backend
npx convex deploy    # Deploy Convex backend to production
npx convex env set VARIABLE_NAME value  # Set environment variables

# Note: This project uses Bun as the runtime, not Node.js
# Note: The development servers are always running - never suggest running them
```

## Architecture Overview

This is a **test/exam management platform** with two primary user roles:
- **Organizers**: Create and manage tests through `/app/*` routes
- **Participants**: Take tests through participant routes

### Tech Stack
- **Runtime**: Bun (not Node.js)
- **Frontend**: TanStack Start (React 19 meta-framework) with file-based routing
- **Backend**: Convex (serverless backend) with real-time capabilities
- **Database**: Convex's built-in database with schema validation
- **Styling**: Tailwind CSS v4 with custom design tokens
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Editor**: TipTap for rich text editing in questions
- **Build/Deploy**: Vite bundler, Cloudflare Workers deployment
- **File Storage**: Cloudflare R2 via @convex-dev/r2
- **Content**: Content Collections for blog/docs MDX content

### Key Architectural Patterns

**Route Organization**:
- `(organizer)/app/*` - Protected organizer dashboard and test management
- `(participant)/*` - Public-facing test-taking interface
- `(auth)/*` - Authentication routes (login, register, password reset)
- `office/*` - Internal admin panel routes
- Routes use TanStack Router with type-safe file-based routing
- Route parameters: `$testId`, `$attemptId`, `$token` (file naming: `s.$testId.index.tsx`)

**Data Flow**:
1. Convex server functions handle all backend logic (in `convex/` directory)
2. Frontend uses generated Convex React hooks for type-safe data fetching
3. Real-time updates via Convex subscriptions
4. TanStack Query integration for caching and synchronization

**Component Structure**:
- `components/pages/` - Full page components for specific routes
- `components/shared/` - Reusable business components
- `components/ui/` - Base UI primitives from shadcn/ui
- Custom hooks in `hooks/` for business logic abstraction

**Authentication & Authorization**:
- Convex Auth handles authentication with multi-provider support (Google OAuth)
- Protected routes use `<Authenticated>` wrapper from Convex Auth
- Role-based access control between organizers and participants
- Permission helpers in `convex/common/permissions.ts`:
  - `requireAuth()` - Ensures user is authenticated
  - `requireOrganizationMember()` - Ensures user belongs to organization
  - `requireOrganizationOwner()` - Ensures user is organization owner
  - `requireCanManageOrganization()` - Ensures user is owner or admin

**Error Handling Pattern**:
- **IMPORTANT**: Always use `ConvexError` from `convex/values` for throwing errors in Convex functions
- Never use standard JavaScript `throw new Error()` in Convex code
- Frontend error handling via `ConvexErrorProvider` (`src/components/providers/convex-error-provider.tsx`)
- Use `useConvexErrorHandler()` hook to handle errors with automatic display routing

**Simple Error (defaults to toast)**:
```typescript
import { ConvexError } from "convex/values";

throw new ConvexError({ message: "Not authenticated" });
```

**Rich Error Format** (for dialogs, redirects, actions):
```typescript
throw new ConvexError({
  message: "Monthly AI question generation limit reached (5/5). Upgrade your plan for more.",
  code: "USAGE_LIMIT_EXCEEDED",        // Optional: error code for categorization
  display: "dialog",                    // Optional: "toast" (default) | "dialog" | "banner" | "none"
  title: "AI Generation Limit Reached", // Optional: title for dialog/banner
  action: "Upgrade Plan",               // Optional: action button label
  redirect: "/app/settings?tab=billing",// Optional: redirect path after action
  // Additional context data (optional):
  usageType: "aiQuestionGeneration",
  current: 5,
  limit: 5,
  plan: "free",
});
```

**Display Types**:
- `toast` (default): Shows a toast notification with optional action button
- `dialog`: Shows an alert dialog with title, message, and optional action button
- `banner`: Falls back to toast (for now)
- `none`: Silent error, only logs to console

**Auto-detection**: Errors with codes containing `LIMIT_EXCEEDED` or `LIMIT_REACHED` automatically use dialog display

**Real-time Features**:
- Test presence tracking with heartbeat system for live monitoring
- Live participant status updates during tests
- Real-time test submission and result processing
- Heartbeat mechanism to track active participants (via `testPresence` and `testPresenceHeartbeats`)

**Multi-tenancy**:
- Organization-based multi-tenancy with `organization`, `organizer` tables
- Users can belong to multiple organizations
- Each user has a `selectedOrganizationId` and `selectedOrganizerId`
- Organization invitations use token-based system with 7-day expiry
- Email invitations sent via Plunk email service

**File Upload & Storage**:
- Uses Cloudflare R2 for file storage via `@convex-dev/r2`
- Storage utilities in `convex/common/storage.ts`
- Public URLs managed via CDN (R2_CDN_URL environment variable)
- Helper functions: `keyToPublicUrl()`, `publicUrlToKey()`
- Upload flow: Generate upload URL → Client uploads → Sync metadata → Delete old files

**Notification System**:
In-app notifications for organizers with real-time updates and Instagram-style batching.

- **Organization-level**: Notifications are created per organization (not per user). All organizers in the same organization see the same notifications.
- **Organizer-level preferences**: Each organizer can customize which notification types they want to receive via `organizerNotificationPreferences` table.
- **Organizer-level read status**: Read status is tracked per organizer via `notificationRead` table, so each organizer has their own unread count.

**Key Tables**:
- `notification` - Individual notification events
- `notificationBatch` - Grouped notifications for display (e.g., "5 participants joined")
- `notificationRead` - Per-organizer read status (join table)
- `organizerNotificationPreferences` - Per-organizer notification settings

**Batching Logic** (`convex/common/notifications.ts`):
- Events within the same time window are grouped into a single batch
- Once a batch is read by ANY organizer, subsequent events create a NEW batch
- This ensures no one misses new events after reading

**Adding a New Notification Type**:
1. Add the type to `NOTIFICATION_TYPES` in `convex/common/notificationTypes.ts`
2. Add batch config in `BATCH_CONFIG` (windowMinutes, maxPreviewCount)
3. Add preference mapping in `TYPE_TO_PREFERENCE`
4. Add to appropriate category in `NOTIFICATION_CATEGORIES`
5. Add label in `NOTIFICATION_LABELS` and description in `NOTIFICATION_DESCRIPTIONS`
6. Add preference field to `organizerNotificationPreferences` schema
7. Update `getPreferences` and `updatePreferences` in `convex/organizer/notifications.ts`
8. Add message formatting in `src/lib/notification-utils.ts` (formatNotificationMessage, getNotificationIcon, getNotificationUrl)
9. Trigger the notification using:
```typescript
await ctx.scheduler.runAfter(0, internal.internal.notifications.createNotification, {
  organizationId,
  type: NOTIFICATION_TYPES.YOUR_NEW_TYPE,
  testId,        // optional
  testName,      // optional
  participantName, // optional
  metadata: {},  // optional extra data
});
```

### Database Schema

Key entities:
- **Test Structure**: `test`, `testSection`, `question`
- **Participant Data**: `testAttempt`, `testAttemptAnswer`, `testSession`, `testParticipant`, `testParticipantGroup`
- **Grading**: `questionGrade` for manual grading records
- **Multi-tenancy**: `organization`, `organizer`, `organizationInvitation`, `organizationPlan`, `organizationUsage`
- **Question Management**: `questionLibrary` for reusable question banks
- **User Groups**: `userGroup`, `userGroupMember` for participant organization
- **AI Features**: `aiThreads`, `aiThreadMessages` for AI question generation
- **Authentication**: Standard Convex Auth tables (`users`, sessions, etc.), `passwordResetTokens`
- **Soft Deletes**: Most tables use `deletedAt` field for soft deletion

**Important Schema Patterns**:
- Soft deletes: Check `deletedAt` field (filter for `deletedAt: undefined` or use `.lte(q.field("deletedAt"), 0)`)
- Ordering: Most collections have an `order` field for manual sorting
- Reference IDs: Questions use `referenceId` (points to section or library) and `originalReferenceId` (tracks source when duplicated)
- Timestamps: `_creationTime` (auto), custom timestamps like `startedAt`, `finishedAt`

### Convex Backend Organization

**Directory Structure**:
```
convex/
├── organizer/          # Organizer-specific mutations/queries
│   ├── test.ts         # Test CRUD operations
│   ├── question.ts     # Question management
│   ├── organization.ts # Organization management
│   ├── invitation.ts   # Invitation system
│   ├── grading.ts      # Manual grading functionality
│   ├── billing.ts      # Subscription and billing
│   └── testResult.ts   # Results and analytics
├── participant/        # Participant-specific functions
├── office/             # Internal admin panel functions
├── ai/                 # AI question generation
├── common/             # Shared utilities and helpers
│   ├── permissions.ts  # Authorization helpers
│   ├── storage.ts      # R2 file storage utilities
│   ├── email.ts        # Email sending utilities
│   ├── planLimits.ts   # Subscription plan limits
│   └── usage.ts        # Usage tracking utilities
├── internal/           # Internal scheduled functions
├── schemas/            # Database schema definitions
├── auth.config.ts      # Authentication configuration
├── crons.ts            # Scheduled cron jobs
└── schema.ts           # Main schema export
```

**Convex Function Patterns**:
- Use `mutation()` for data modifications
- Use `query()` for data reads (automatically cached and reactive)
- Use `action()` for external API calls or multi-step operations
- Use `internalMutation()` / `internalQuery()` for scheduler-only functions
- Always validate inputs with Convex validators (`v.*`)
- Check ownership/permissions at the start of mutations

**Scheduled Functions**:
- Test activation/deactivation uses `ctx.scheduler.runAt()`
- Job IDs stored in test record (`activationJobId`, `finishJobId`)
- Cancel existing jobs before scheduling new ones to prevent duplicates
- Email sending scheduled asynchronously via `ctx.scheduler.runAfter(0, ...)`

### Testing Approach

Tests use Vitest with React Testing Library. Test files should follow the pattern `*.test.tsx` or `*.spec.tsx`.
**Note**: Testing infrastructure is configured but no test files currently exist in the codebase.

### Environment Variables

**Frontend (.env.local)**:
- `CONVEX_DEPLOYMENT` - Convex deployment name

**Backend (Convex Dashboard or CLI)**:
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` - OAuth credentials
- `SITE_URL` - Application URL for redirects
- `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` - Cloudflare R2 credentials
- `R2_BUCKET`, `R2_ENDPOINT`, `R2_CDN_URL`, `R2_TOKEN` - R2 configuration
- `PLUNK_SECRET_API_KEY`, `PLUNK_API_URL`, `PLUNK_FROM_EMAIL` - Email service
- `GOOGLE_GENERATIVE_AI_API_KEY` - Google Gemini API key for AI question generation
- `JWKS`, `JWT_PRIVATE_KEY` - Auth tokens (auto-generated by Convex Auth)

### Common Patterns & Conventions

**Ownership Checking**:
```typescript
const { isOwner, test } = await checkTestOwnership(ctx, testId);
if (!isOwner) {
  throw new ConvexError({ message: "Unauthorized" });
}
```

**Soft Delete Pattern**:
```typescript
// Delete (soft)
await ctx.db.patch(id, { deletedAt: Date.now() });

// Query (exclude deleted)
.filter((q) => q.lte(q.field("deletedAt"), 0))
// or
.filter((q) => q.eq(q.field("deletedAt"), undefined))
```

**Order Management**:
When adding/removing items with order field, update neighboring items' order values to maintain sequence.

**Question Duplication**:
Questions can be duplicated from question libraries to test sections. Track origin with `originalReferenceId`.

### Deployment

The app is deployed to Cloudflare Workers via Wrangler.
- TypeScript path aliases: `@/*` → `./src/*`, `@convex/*` → `convex/*`, `content-collections` → `./.content-collections/generated`
- Environment configuration: `.env.local` for Convex deployment settings
- Frontend deployed to Cloudflare Workers via `bun run deploy`
- Convex backend deploys separately via `npx convex deploy`
- Sitemap generated during deploy via `bun run generate:sitemap`
