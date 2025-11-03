import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Zap, FileText, GraduationCap } from "lucide-react";

type TestType = "quick" | "standard" | "advanced";

export default function CreateTestPage() {
  const navigate = useNavigate();
  const [testName, setTestName] = useState("");
  const [testType, setTestType] = useState<TestType>("standard");
  const [duration, setDuration] = useState(60);

  const handleCreate = () => {
    // TODO: Create test
    const dummyTestId = "new-test-id";
    navigate({
      to: "/app/tests/$testId/questions",
      params: { testId: dummyTestId },
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-12">
      <Card>
        <CardHeader>
          <CardTitle>Create Test</CardTitle>
          <CardDescription>Fill in the details to create a new test</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Test Name */}
          <div className="space-y-2">
            <Label htmlFor="testName">Test Name</Label>
            <Input
              id="testName"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder="e.g., JavaScript Quiz"
              autoFocus
            />
          </div>

          {/* Test Type */}
          <div className="space-y-3">
            <Label>Type</Label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => {
                  setTestType("quick");
                  setDuration(30);
                }}
                className={`p-4 border rounded-lg text-center transition-all ${
                  testType === "quick"
                    ? "border-primary bg-primary/5"
                    : "hover:border-muted-foreground/50"
                }`}
              >
                <Zap className={`size-5 mx-auto mb-2 ${testType === "quick" ? "text-primary" : ""}`} />
                <div className="text-sm font-medium">Quick</div>
                <div className="text-xs text-muted-foreground">~30 min</div>
              </button>

              <button
                onClick={() => {
                  setTestType("standard");
                  setDuration(60);
                }}
                className={`p-4 border rounded-lg text-center transition-all ${
                  testType === "standard"
                    ? "border-primary bg-primary/5"
                    : "hover:border-muted-foreground/50"
                }`}
              >
                <FileText className={`size-5 mx-auto mb-2 ${testType === "standard" ? "text-primary" : ""}`} />
                <div className="text-sm font-medium">Standard</div>
                <div className="text-xs text-muted-foreground">~60 min</div>
              </button>

              <button
                onClick={() => {
                  setTestType("advanced");
                  setDuration(120);
                }}
                className={`p-4 border rounded-lg text-center transition-all ${
                  testType === "advanced"
                    ? "border-primary bg-primary/5"
                    : "hover:border-muted-foreground/50"
                }`}
              >
                <GraduationCap className={`size-5 mx-auto mb-2 ${testType === "advanced" ? "text-primary" : ""}`} />
                <div className="text-sm font-medium">Advanced</div>
                <div className="text-xs text-muted-foreground">~120 min</div>
              </button>
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              min={5}
              max={300}
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value) || 60)}
            />
          </div>

          {/* Create Button */}
          <Button
            onClick={handleCreate}
            disabled={!testName.trim()}
            size="lg"
            className="w-full"
          >
            Create Test
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
