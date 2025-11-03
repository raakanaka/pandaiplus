import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

export default function SettingsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { settings, updateSettings } = useTestV2(testId);
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="space-y-6">
      {/* Basic Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle>Test Settings</CardTitle>
          <CardDescription>
            Configure your test essentials
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Test Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Test Name</Label>
            <Input
              id="name"
              value={settings.name}
              onChange={(e) => updateSettings({ name: e.target.value })}
              placeholder="Enter test name"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={settings.description}
              onChange={(e) => updateSettings({ description: e.target.value })}
              placeholder="What is this test about?"
              rows={3}
            />
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              min={1}
              value={settings.duration}
              onChange={(e) => updateSettings({ duration: parseInt(e.target.value) })}
              placeholder="60"
            />
          </div>

          {/* Passing Score */}
          <div className="space-y-2">
            <Label htmlFor="passingScore">Passing Score (%)</Label>
            <Input
              id="passingScore"
              type="number"
              min={0}
              max={100}
              value={settings.passingScore}
              onChange={(e) =>
                updateSettings({ passingScore: parseInt(e.target.value) })
              }
            />
          </div>

          {/* Advanced Toggle */}
          <div className="pt-4 border-t">
            <Button
              variant="ghost"
              className="w-full justify-between"
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              <span className="text-sm font-medium">Advanced Options</span>
              {showAdvanced ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
            </Button>

            {showAdvanced && (
              <div className="space-y-6 mt-6">
                {/* Category */}
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={settings.category}
                    onChange={(e) => updateSettings({ category: e.target.value })}
                    placeholder="e.g., Technical, Academic"
                  />
                </div>

                {/* Language */}
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Input
                    id="language"
                    value={settings.language}
                    onChange={(e) => updateSettings({ language: e.target.value })}
                    placeholder="e.g., English, Indonesian"
                  />
                </div>

                {/* Total Points */}
                <div className="space-y-2">
                  <Label htmlFor="totalPoints">Total Points</Label>
                  <Input
                    id="totalPoints"
                    type="number"
                    min={1}
                    value={settings.totalPoints}
                    onChange={(e) => updateSettings({ totalPoints: parseInt(e.target.value) })}
                  />
                </div>

                {/* Show Score Immediately */}
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="showScore">Show Score Immediately</Label>
                    <p className="text-xs text-muted-foreground">
                      Display results right after submission
                    </p>
                  </div>
                  <Switch
                    id="showScore"
                    checked={settings.showScoreImmediately}
                    onCheckedChange={(checked) =>
                      updateSettings({ showScoreImmediately: checked })
                    }
                  />
                </div>

                {/* Allow Review */}
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label htmlFor="allowReview">Allow Answer Review</Label>
                    <p className="text-xs text-muted-foreground">
                      Let participants review their answers
                    </p>
                  </div>
                  <Switch
                    id="allowReview"
                    checked={settings.allowReview}
                    onCheckedChange={(checked) => updateSettings({ allowReview: checked })}
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
