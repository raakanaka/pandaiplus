import { useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AccessTypeSection } from "./section-access-type";
import { PasswordSection } from "./section-password";
import { SchedulingSection } from "./section-scheduling";
import { WhitelistSection } from "./section-whitelist";
import { RestrictionsSection } from "./section-restrictions";

export default function AccessPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });

  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });
  const accessSettings = useQuery(api.organizer.testAccess.getAccessSettings, {
    testId: testId as Id<"test">,
  });

  if (!test || !accessSettings) {
    return <div>Loading...</div>;
  }

  const isPublic = accessSettings.access === "public";
  const isPrivate = accessSettings.access === "private";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-medium tracking-tight">Access Control</h2>
        <p className="text-muted-foreground mt-1">
          Manage who can access this test and when
        </p>
      </div>

      <AccessTypeSection testId={testId} initialValue={accessSettings.access}>
        <WhitelistSection testId={testId} visible={isPrivate} />
        <RestrictionsSection
          testId={testId}
          initialDomains={accessSettings.allowedEmailDomains}
          initialIPs={accessSettings.allowedIpAddresses}
          visible={isPublic}
        />
      </AccessTypeSection>

      <PasswordSection testId={testId} initialPassword={accessSettings.password} />

      <SchedulingSection
        testId={testId}
        initialStartAt={accessSettings.scheduledStartAt}
        initialEndAt={accessSettings.scheduledEndAt}
      />
    </div>
  );
}
