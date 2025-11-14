# TODO: Implement @convex-dev/presence Component

## Overview

This document outlines the plan to implement the @convex-dev/presence component to replace the removed custom testPresence system. The new component provides a more robust, mature, and reusable presence solution.

## Why Migration?

The previous custom testPresence implementation has been removed because:
- It was tightly coupled to the test system only
- Required manual schema management
- Limited to 6-second heartbeat accuracy
- Not reusable for other features

The @convex-dev/presence component offers:
- Battle-tested, production-ready code
- Agnostic design - works with any "room" concept
- Efficient scheduled functions (no polling)
- Built-in React hooks
- Can be reused for future features (live collaboration, etc.)

## Installation Steps

### 1. Install the Package

```bash
bun add @convex-dev/presence
```

### 2. Configure Convex Component

Update `convex/convex.config.ts`:

```typescript
import { defineApp } from "convex/server";
import presence from "@convex-dev/presence/convex.config.js";

const app = defineApp();
app.use(presence);
export default app;
```

### 3. Create Presence API Wrapper

Create `convex/presence.ts`:

```typescript
import { mutation, query } from "./_generated/server";
import { components } from "./_generated/api";
import { v } from "convex/values";
import { Presence } from "@convex-dev/presence";
import { getAuthUserId } from "@convex-dev/auth/server";

export const presence = new Presence(components.presence);

export const heartbeat = mutation({
  args: {
    roomId: v.string(), // Use testId as roomId
    userId: v.string(),
    sessionId: v.string(),
    interval: v.number(),
  },
  handler: async (ctx, { roomId, userId, sessionId, interval }) => {
    // Add authorization check
    const authUserId = await getAuthUserId(ctx);
    if (!authUserId || authUserId !== userId) {
      throw new ConvexError({ message: "Unauthorized" });
    }

    // Verify user has access to test
    const testId = ctx.db.normalizeId("test", roomId);
    if (!testId) {
      throw new ConvexError({ message: "Invalid test ID" });
    }

    const test = await ctx.db.get(testId);
    if (!test || test.deletedAt) {
      throw new ConvexError({ message: "Test not found" });
    }

    return await presence.heartbeat(ctx, roomId, userId, sessionId, interval);
  },
});

export const list = query({
  args: { roomToken: v.string() },
  handler: async (ctx, { roomToken }) => {
    // roomToken will be the testId
    // No auth check here to avoid per-user reads
    return await presence.list(ctx, roomToken);
  },
});

export const disconnect = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    // Can't check auth - called via sendBeacon on page unload
    return await presence.disconnect(ctx, sessionToken);
  },
});
```

## Frontend Integration

### 1. Update Monitoring Queries

Update `convex/organizer/testMonitoring.ts`:

```typescript
// In getMonitoringOverview
const presenceData = await ctx.runQuery(api.presence.list, {
  roomToken: args.testId
});
const activeCount = presenceData.length;

// In getActiveParticipants
const presenceData = await ctx.runQuery(api.presence.list, {
  roomToken: args.testId
});

// Map presence data to participant info
const presenceMap = new Map(
  presenceData.map(p => [p.participantId, p])
);

// Add to participant data
isOnline: presenceMap.has(participantId),
lastActive: presenceMap.get(participantId)?.latestJoinedAt || 0,
```

### 2. Add Presence Hook to Test Pages

For participant test-taking pages:

```typescript
import usePresence from "@convex-dev/presence/react";
import { api } from "../convex/_generated/api";

function TestAttemptPage({ testId, userId }) {
  // Use testId as roomId, include section info in presence data
  const presenceState = usePresence(
    api.presence,
    testId,
    userId,
    {
      // Include custom data
      testSectionId: currentSectionId,
      attemptId: testAttemptId,
    }
  );

  // Presence is automatically managed
  return <YourTestUI />;
}
```

### 3. Display Real-time Presence

For organizer monitoring:

```typescript
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

function TestMonitor({ testId }) {
  const presence = useQuery(api.presence.list, {
    roomToken: testId
  });

  return (
    <div>
      <div>Active: {presence?.length || 0}</div>
      {presence?.map(user => (
        <div key={user.participantId}>
          {user.participantId} - {user.data?.testSectionId}
        </div>
      ))}
    </div>
  );
}
```

## Migration Checklist

### Backend Tasks
- [ ] Install @convex-dev/presence package
- [ ] Add presence component to convex.config.ts
- [ ] Create convex/presence.ts with auth wrappers
- [ ] Update testMonitoring.ts to use presence API
- [ ] Update dashboard.ts getActiveTests to use presence

### Frontend Tasks
- [ ] Add usePresence hook to test attempt pages
- [ ] Pass testSectionId in presence data
- [ ] Update monitor.tsx to show real-time presence
- [ ] Update dashboard to show real-time active counts
- [ ] Test presence updates when switching sections
- [ ] Test presence clears on test submission

### Testing
- [ ] Verify presence updates within 1-2 seconds
- [ ] Test multiple participants in same test
- [ ] Verify presence clears on tab close
- [ ] Test presence survives page refresh
- [ ] Verify section distribution is accurate

## Benefits After Implementation

1. **Real-time Accuracy**: Updates within 1-2 seconds vs 6 seconds
2. **Better Performance**: Efficient scheduled functions, no polling
3. **Reusability**: Can use for future features (live collaboration)
4. **Maintained**: Active development and bug fixes from Convex team
5. **Simpler Code**: No custom schema or heartbeat management

## Future Extensions

Once implemented, presence can be extended for:
- Show which question a participant is on
- Live cursor tracking for collaborative features
- "User is typing" indicators for messaging
- Real-time viewer count for public tests
- Activity heatmaps

## Resources

- [Component Docs](https://github.com/get-convex/presence)
- [Example App](https://presence.previews.convex.dev)
- [Video Tutorial](https://www.youtube.com/watch?v=ZZTm_NtWJrs)
- [Convex Discord](https://convex.dev/community) for support