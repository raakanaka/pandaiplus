;

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { useAuthActions } from "@convex-dev/auth/react";
import { useParams, useNavigate } from "@tanstack/react-router";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import { Authenticated, Unauthenticated, useMutation } from "convex/react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ConvexError } from "convex/values";

const InviteAcceptance = () => {
  const { token } = useParams({ from: "/invite/$token" });
  const navigate = useNavigate();
  const invitation = useQuery(api.organizer.invitation.getInvitation, { token });
  const [isAccepting, setIsAccepting] = useState(false);

  // Show loading state while fetching invitation
  if (invitation === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 flex flex-col items-center gap-4">
            <CircleNotchIcon className="size-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Loading invitation...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error if invitation not found or expired
  if (!invitation || invitation.status !== "pending") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-destructive/10">
                <XCircleIcon className="size-6 text-destructive" />
              </div>
              <div>
                <CardTitle>Invalid Invitation</CardTitle>
                <CardDescription>
                  {!invitation
                    ? "This invitation link is invalid or has been removed."
                    : invitation.status === "accepted"
                    ? "This invitation has already been accepted."
                    : invitation.status === "revoked"
                    ? "This invitation has been revoked."
                    : "This invitation is no longer valid."}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate({ to: "/" })} className="w-full">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show expired warning
  if (invitation.isExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-destructive/10">
                <WarningCircleIcon className="size-6 text-destructive" />
              </div>
              <div>
                <CardTitle>Invitation Expired</CardTitle>
                <CardDescription>
                  This invitation has expired. Please contact the organization owner for a new
                  invitation.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 border rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <Avatar className="size-12">
                  {invitation.organization.image ? (
                    <AvatarImage src={invitation.organization.image} />
                  ) : (
                    <AvatarFallback>
                      {invitation.organization.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div>
                  <p className="font-medium">{invitation.organization.name}</p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {invitation.organization.type}
                  </p>
                </div>
              </div>
            </div>
            <Button onClick={() => navigate({ to: "/" })} className="w-full">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <CheckCircleIcon className="size-6 text-primary" />
            </div>
            <div>
              <CardTitle>You've been invited!</CardTitle>
              <CardDescription>Join your team on Evaly</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Organization Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/30">
              <Avatar className="size-12">
                {invitation.organization.image ? (
                  <AvatarImage src={invitation.organization.image} />
                ) : (
                  <AvatarFallback>
                    {invitation.organization.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
              <div>
                <p className="font-medium">{invitation.organization.name}</p>
                <p className="text-sm text-muted-foreground capitalize">
                  {invitation.organization.type}
                </p>
              </div>
            </div>

            {/* Invitation Details */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Invited by:</span>
                <span className="font-medium">{invitation.inviter.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Role:</span>
                <span className="font-medium capitalize">{invitation.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email:</span>
                <span className="font-medium text-xs">{invitation.email}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <Unauthenticated>
            <div className="space-y-3">
              <Alert>
                <AlertDescription className="text-sm">
                  Please sign in with Google to accept this invitation.
                </AlertDescription>
              </Alert>
              <GoogleLogin />
            </div>
          </Unauthenticated>

          <Authenticated>
            <AcceptInvitationActions
              token={token}
              invitationEmail={invitation.email}
              isAccepting={isAccepting}
              setIsAccepting={setIsAccepting}
            />
          </Authenticated>
        </CardContent>
      </Card>
    </div>
  );
};

export default InviteAcceptance;

// Google Sign-in Component
const GoogleIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      className="w-5 h-5"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
};

const GoogleLogin = () => {
  const { signIn } = useAuthActions();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setIsLoading(true);
    await signIn("google", {
      redirectTo: location.toString(),
    });
    setIsLoading(false);
  };

  return (
    <Button
      variant="outline"
      type="button"
      size="lg"
      className="gap-2 w-full font-medium border-foreground/20"
      onClick={handleSignIn}
      disabled={isLoading}
    >
      {isLoading ? (
        <CircleNotchIcon size={16} className="animate-spin" />
      ) : (
        <>
          <GoogleIcon />
          Sign in with Google
        </>
      )}
    </Button>
  );
};

// Accept/Decline Actions Component
const AcceptInvitationActions = ({
  token,
  invitationEmail,
  isAccepting,
  setIsAccepting,
}: {
  token: string;
  invitationEmail: string;
  isAccepting: boolean;
  setIsAccepting: (value: boolean) => void;
}) => {
  const navigate = useNavigate();
  const user = useQuery(api.organizer.profile.getProfile);
  const acceptInvitation = useMutation(api.organizer.invitation.acceptInvitation);

  const emailMismatch = user?.email && user.email.toLowerCase() !== invitationEmail.toLowerCase();

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      await acceptInvitation({ token });
      toast.success("Successfully joined the organization!");

      // Navigate to the organization dashboard
      setTimeout(() => {
        navigate({ to: "/app" });
      }, 500);
    } catch (error) {
      const errorMessage =
        error instanceof ConvexError
          ? (error.data as { message: string }).message
          : error instanceof Error
          ? error.message
          : "Failed to accept invitation";
      toast.error(errorMessage);
      console.error("Error accepting invitation:", error);
      setIsAccepting(false);
    }
  };

  const handleDecline = () => {
    navigate({ to: "/" });
  };

  return (
    <div className="space-y-3">
      {user?.email && !emailMismatch && (
        <Alert>
          <AlertDescription className="text-sm">
            Signed in as <span className="font-medium">{user.email}</span>
          </AlertDescription>
        </Alert>
      )}

      {emailMismatch && (
        <Alert variant="destructive">
          <WarningCircleIcon className="size-4" />
          <AlertDescription className="text-sm">
            You're signed in as <span className="font-medium">{user.email}</span>, but this
            invitation was sent to <span className="font-medium">{invitationEmail}</span>. Please
            sign in with the correct account.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={handleDecline}
          disabled={isAccepting}
          className="flex-1"
        >
          Decline
        </Button>
        <Button
          onClick={handleAccept}
          disabled={isAccepting || !!emailMismatch}
          className="flex-1"
        >
          {isAccepting ? (
            <>
              <CircleNotchIcon className="size-4 animate-spin mr-2" />
              Accepting...
            </>
          ) : (
            "Accept Invitation"
          )}
        </Button>
      </div>
    </div>
  );
};
