import { defineSchema } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { users } from "./schemas/users";
import { organization } from "./schemas/organization";
import { organizer } from "./schemas/organizer";
import { organizationInvitationSchema } from "./schemas/organizationInvitation";
import { test } from "./schemas/test";
import { question } from "./schemas/question";
import { questionLibrary } from "./schemas/questionLibrary";
import { testSection } from "./schemas/testSection";
import { whistlist } from "./schemas/whistlist";
import { testAttempt, testAttemptAnswer } from "./schemas/testAttempt";
import { testPresence, testPresenceHeartbeats, testParticipant, testParticipantGroup } from "./schemas/test";
import { userGroup } from "./schemas/userGroup";
import { userGroupMember } from "./schemas/userGroupMember";
import { questionGrade } from "./schemas/questionGrade";
import { testSession } from "./schemas/testSession";

export default defineSchema({
  ...authTables,
  users,
  organization,
  organizer,
  organizationInvitation: organizationInvitationSchema,
  test,
  testSection,
  question,
  questionLibrary,
  whistlist,
  testAttempt,
  testAttemptAnswer,
  testPresence,
  testPresenceHeartbeats,
  testParticipant,
  testParticipantGroup,
  userGroup,
  userGroupMember,
  questionGrade,
  testSession,
});
