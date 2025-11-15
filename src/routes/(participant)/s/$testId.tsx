import LoginParticipantPage from "@/components/pages/login-participant";
import { NotFound } from "@/components/pages/not-found";
import SectionPasswordForm from "@/components/pages/~participants/landing-test/section-password-form";
import LoadingScreen from "@/components/shared/loading-screen";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { createFileRoute, Outlet, useParams } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { Unauthenticated, useMutation } from "convex/react";
import { Authenticated } from "convex/react";
import { AuthLoading } from "convex/react";
import { useEffect, useState } from "react";
import SectionTestFinished from "@/components/pages/~participants/landing-test/section-test-finished";

export const Route = createFileRoute("/(participant)/s/$testId")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <AuthLoading>
        <LoadingScreen />
      </AuthLoading>
      <Unauthenticated>
        <LoginParticipantPage />
      </Unauthenticated>
      <Authenticated>
        <AuthedScreen />
      </Authenticated>
    </>
  );
}

const AuthedScreen = () => {
  const { testId } = Route.useParams()

  const test = useQuery(api.participant.test.getById, {
    id: testId as Id<"test">,
  });

  const createTestSession = useMutation(
    api.participant.testSession.createOrUpdate
  );

  useEffect(() => {
    if (!testId) return;
    createTestSession({ testId: testId as Id<"test"> });
  }, [testId]);

  const session = useQuery(api.participant.testSession.isSessionValid, {
    testId: testId as Id<"test">,
  });

  if (session === undefined || test === undefined) {
    return <LoadingScreen />;
  }

  if (session === "unauthorized") {
    return null;
  }

  // If the session is not found, we need to create a new session
  if (session === "session_not_found") {
    return <LoadingScreen />;
  }

  if (session === "incorrect_password") {
    return <SectionPasswordForm testId={testId as Id<"test">} />;
  }

  if (session === "test_not_found" || test === null) {
    return <NotFound />;
  }

  if (test.finishedAt && test.finishedAt < Date.now()) {
    return <SectionTestFinished isResultShowedImmediately={test.showResultImmediately} test={test} />;
  }

  if (!test.isPublished) {
    return <NotFound />;
  }

  return <Outlet />;
};
