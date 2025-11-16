import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { MagicWandIcon } from "@phosphor-icons/react/dist/csr/MagicWand";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useState } from "react";
import LayoutTransition from "@/components/layout/layout-transition";
import { LockIcon } from "@phosphor-icons/react/dist/csr/Lock";

export const Route = createFileRoute("/(organizer)/app/questions/create/")({
  component: ()=> (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Create Question Bank | Evaly",
      },
      {
        name: "description",
        content: "Create a reusable collection of questions",
      },
    ],
  }),
});

function RouteComponent() {
  const navigate = useNavigate();
  const createQuestionLibrary = useMutation(api.organizer.questionLibrary.create);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [bankTitle, setBankTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateBank = async () => {
    if (!bankTitle.trim()) {
      alert("Please enter a title for your question bank.");
      return;
    }

    try {
      setIsCreating(true);
      const bankId = await createQuestionLibrary({
        title: bankTitle,
        description: undefined,
      });

      // Navigate to the new bank
      navigate({
        to: "/app/questions/$id",
        params: { id: bankId },
      });
    } catch (error) {
      console.error("Failed to create question bank:", error);
      alert("Failed to create question bank. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <Link to="/app/questions">
            <Button variant="ghost" size="sm" className="-ml-3 mb-2">
              <ArrowLeftIcon className="size-4" />
              Back
            </Button>
          </Link>
          <h1 className="text-2xl font-medium tracking-tight">Create Question Bank</h1>
        </div>

        <div className="space-y-3">
          <Card
            className="hover:border-primary/50 cursor-pointer transition-all group"
            onClick={() => setIsDialogOpen(true)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors flex-shrink-0">
                  <PlusIcon className="h-6 w-6 text-primary" weight="bold" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">Create from Scratch</h3>
                  <p className="text-muted-foreground text-sm">
                    Start with a blank question bank
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Link to="/app/questions/create/import">
            <Card className="hover:border-primary/50 cursor-pointer transition-all group">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg  flex items-center justify-center bg-indigo-500/10 transition-colors flex-shrink-0">
                    <MagicWandIcon className="h-6 w-6 text-indigo-600" weight="bold" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">Import & Generate with AI</h3>
                    <p className="text-muted-foreground text-sm">
                      Import PDFs or paste text to instantly generate questions
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Question Bank</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Mathematics Quiz Bank"
                value={bankTitle}
                onChange={(e) => setBankTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !isCreating) {
                    handleCreateBank();
                  }
                }}
                autoFocus
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateBank}
                disabled={isCreating || !bankTitle.trim()}
              >
                {isCreating ? "Creating..." : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
