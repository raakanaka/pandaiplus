import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { X, Plus } from "lucide-react";
import { useState } from "react";

export default function AccessPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { access, updateAccess } = useTestV2(testId);
  const [newEmail, setNewEmail] = useState("");

  const addEmail = () => {
    if (newEmail && !access.allowedEmails.includes(newEmail)) {
      updateAccess({
        allowedEmails: [...access.allowedEmails, newEmail],
      });
      setNewEmail("");
    }
  };

  const removeEmail = (email: string) => {
    updateAccess({
      allowedEmails: access.allowedEmails.filter((e) => e !== email),
    });
  };

  return (
    <div className="space-y-6">
      {/* Access Control Card */}
      <Card>
        <CardHeader>
          <CardTitle>Access Control</CardTitle>
          <CardDescription>
            Control who can access your test
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Public Access */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="isPublic">Public Access</Label>
              <p className="text-xs text-muted-foreground">
                Anyone with the link can access this test
              </p>
            </div>
            <Switch
              id="isPublic"
              checked={access.isPublic}
              onCheckedChange={(checked) => updateAccess({ isPublic: checked })}
            />
          </div>

          {/* Require Password */}
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="requirePassword">Require Password</Label>
                <p className="text-xs text-muted-foreground">
                  Participants need a password to start the test
                </p>
              </div>
              <Switch
                id="requirePassword"
                checked={access.requirePassword}
                onCheckedChange={(checked) =>
                  updateAccess({ requirePassword: checked })
                }
              />
            </div>

            {access.requirePassword && (
              <div className="space-y-2 pt-2">
                <Label htmlFor="password">Test Password</Label>
                <Input
                  id="password"
                  type="text"
                  value={access.password || ""}
                  onChange={(e) => updateAccess({ password: e.target.value })}
                  placeholder="Enter password"
                />
              </div>
            )}
          </div>

          {/* Allowed Emails */}
          <div className="space-y-3">
            <div>
              <Label>Allowed Email Addresses (Optional)</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Only these email addresses can access the test. Leave empty to allow
                all.
              </p>
            </div>

            {access.allowedEmails.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {access.allowedEmails.map((email) => (
                  <Badge key={email} variant="secondary" className="gap-1">
                    {email}
                    <button
                      onClick={() => removeEmail(email)}
                      className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="participant@example.com"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addEmail();
                  }
                }}
              />
              <Button variant="outline" size="icon" onClick={addEmail}>
                <Plus className="size-4" />
              </Button>
            </div>
          </div>

          {/* Max Attempts */}
          <div className="space-y-2">
            <Label htmlFor="maxAttempts">Maximum Attempts</Label>
            <Input
              id="maxAttempts"
              type="number"
              min={1}
              value={access.maxAttempts}
              onChange={(e) =>
                updateAccess({ maxAttempts: parseInt(e.target.value) })
              }
            />
            <p className="text-xs text-muted-foreground">
              Number of times a participant can attempt this test
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Security & Anti-Cheating Card */}
      <Card>
        <CardHeader>
          <CardTitle>Security & Anti-Cheating</CardTitle>
          <CardDescription>
            Prevent cheating and ensure test integrity
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Prevent Cheating */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="preventCheating">Enable Anti-Cheating Measures</Label>
              <p className="text-xs text-muted-foreground">
                Disable copy/paste, right-click, and tab switching detection
              </p>
            </div>
            <Switch
              id="preventCheating"
              checked={access.preventCheating}
              onCheckedChange={(checked) =>
                updateAccess({ preventCheating: checked })
              }
            />
          </div>

          {/* Randomize Questions */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="randomizeQuestions">Randomize Question Order</Label>
              <p className="text-xs text-muted-foreground">
                Show questions in random order for each participant
              </p>
            </div>
            <Switch
              id="randomizeQuestions"
              checked={access.randomizeQuestions}
              onCheckedChange={(checked) =>
                updateAccess({ randomizeQuestions: checked })
              }
            />
          </div>

          {/* Lockdown Browser */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="lockdownBrowser">Require Lockdown Browser</Label>
              <p className="text-xs text-muted-foreground">
                Force fullscreen mode and prevent external apps (Advanced)
              </p>
            </div>
            <Switch
              id="lockdownBrowser"
              checked={access.lockdownBrowser}
              onCheckedChange={(checked) =>
                updateAccess({ lockdownBrowser: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button size="lg">Save Changes</Button>
      </div>
    </div>
  );
}
