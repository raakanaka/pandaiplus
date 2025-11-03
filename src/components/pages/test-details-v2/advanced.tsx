import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";

export default function AdvancedPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { advanced, updateAdvanced } = useTestV2(testId);

  return (
    <div className="space-y-6">
      {/* Navigation & Flow Card */}
      <Card>
        <CardHeader>
          <CardTitle>Navigation & Flow</CardTitle>
          <CardDescription>
            Control how participants navigate through your test
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Allow Back Navigation */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="allowBack">Allow Back Navigation</Label>
              <p className="text-xs text-muted-foreground">
                Participants can go back to previous questions
              </p>
            </div>
            <Switch
              id="allowBack"
              checked={advanced.allowBackNavigation}
              onCheckedChange={(checked) =>
                updateAdvanced({ allowBackNavigation: checked })
              }
            />
          </div>

          {/* Show Progress Bar */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="progressBar">Show Progress Bar</Label>
              <p className="text-xs text-muted-foreground">
                Display completion percentage at the top
              </p>
            </div>
            <Switch
              id="progressBar"
              checked={advanced.showProgressBar}
              onCheckedChange={(checked) =>
                updateAdvanced({ showProgressBar: checked })
              }
            />
          </div>

          {/* Time Per Question */}
          <div className="space-y-2">
            <Label htmlFor="timePerQuestion">
              Time Per Question (seconds, optional)
            </Label>
            <Input
              id="timePerQuestion"
              type="number"
              min={0}
              value={advanced.timePerQuestion || ""}
              onChange={(e) =>
                updateAdvanced({
                  timePerQuestion: e.target.value
                    ? parseInt(e.target.value)
                    : undefined,
                })
              }
              placeholder="No limit"
            />
            <p className="text-xs text-muted-foreground">
              Auto-submit question after this time expires
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Logic Card */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Logic</CardTitle>
          <CardDescription>
            Skip logic, branching, and conditional questions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Skip Logic */}
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="skipLogic">Enable Skip Logic</Label>
                <p className="text-xs text-muted-foreground">
                  Skip questions based on previous answers
                </p>
              </div>
              <Switch
                id="skipLogic"
                checked={advanced.skipLogic}
                onCheckedChange={(checked) => updateAdvanced({ skipLogic: checked })}
              />
            </div>

            {advanced.skipLogic && (
              <div className="pt-2 space-y-2">
                <Badge variant="secondary">Coming Soon</Badge>
                <p className="text-xs text-muted-foreground">
                  Define skip logic rules per question in the Questions page
                </p>
              </div>
            )}
          </div>

          {/* Branching Logic */}
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="branching">Enable Branching Logic</Label>
                <p className="text-xs text-muted-foreground">
                  Create different paths based on answers
                </p>
              </div>
              <Switch
                id="branching"
                checked={advanced.branchingLogic}
                onCheckedChange={(checked) =>
                  updateAdvanced({ branchingLogic: checked })
                }
              />
            </div>

            {advanced.branchingLogic && (
              <div className="pt-2 space-y-2">
                <Badge variant="secondary">Coming Soon</Badge>
                <p className="text-xs text-muted-foreground">
                  Configure branching paths in the Questions page
                </p>
              </div>
            )}
          </div>

          {/* Conditional Questions */}
          {advanced.conditionalQuestions.length > 0 && (
            <div className="space-y-2">
              <Label>Conditional Rules ({advanced.conditionalQuestions.length})</Label>
              <div className="border rounded p-4 text-center text-sm text-muted-foreground">
                Conditional question rules will appear here
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button size="lg">Save Changes</Button>
      </div>
    </div>
  );
}
