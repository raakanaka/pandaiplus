import { defineSchema } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { users } from "./schemas/users";
import { organization } from "./schemas/organization";
import { organizer } from "./schemas/organizer";
import { organizationInvitationSchema } from "./schemas/organizationInvitation";
import { organizationPlan } from "./schemas/organizationPlan";
import { organizationUsage } from "./schemas/organizationUsage";
import { test } from "./schemas/test";
import { question } from "./schemas/question";
import { questionLibrary } from "./schemas/questionLibrary";
import { testSection } from "./schemas/testSection";
import { whistlist } from "./schemas/whistlist";
import { testAttempt, testAttemptAnswer } from "./schemas/testAttempt";
import { testParticipant, testParticipantGroup } from "./schemas/test";
import { userGroup } from "./schemas/userGroup";
import { userGroupMember } from "./schemas/userGroupMember";
import { questionGrade } from "./schemas/questionGrade";
import { testSession } from "./schemas/testSession";
import { aiThreads, aiThreadMessages } from "./schemas/aiThreads";
import { passwordResetTokens } from "./schemas/passwordResetToken";
import { emailVerificationTokens } from "./schemas/emailVerificationToken";
import { testActivityLog } from "./schemas/testActivityLog";
import { notification } from "./schemas/notification";
import { notificationBatch } from "./schemas/notificationBatch";
import { notificationRead } from "./schemas/notificationRead";
import { organizerNotificationPreferences } from "./schemas/organizerNotificationPreferences";

export default defineSchema({
  ...authTables,
  users,
  organization,
  organizer,
  organizationInvitation: organizationInvitationSchema,
  organizationPlan,
  organizationUsage,
  test,
  testSection,
  question,
  questionLibrary,
  whistlist,
  testAttempt,
  testAttemptAnswer,
  testParticipant,
  testParticipantGroup,
  userGroup,
  userGroupMember,
  questionGrade,
  testSession,
  aiThreads,
  aiThreadMessages,
  passwordResetTokens,
  emailVerificationTokens,
  testActivityLog,
  notification,
  notificationBatch,
  notificationRead,
  organizerNotificationPreferences,
});
