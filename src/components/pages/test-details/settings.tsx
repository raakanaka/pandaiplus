import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { NoteIcon } from "@phosphor-icons/react/dist/csr/Note";
import { GearIcon } from "@phosphor-icons/react/dist/csr/Gear";
import { WarningIcon } from "@phosphor-icons/react/dist/csr/Warning";
import { ShuffleIcon } from "@phosphor-icons/react/dist/csr/Shuffle";
import { getErrorMessage } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Editor } from "@/components/shared/editor/editor";
import { toast } from "sonner";
import { SchedulingSection } from "./settings/section-scheduling";
import { DurationSection } from "./settings/section-duration";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });

  const accessSettings = useQuery(api.organizer.testAccess.getAccessSettings, {
    testId: testId as Id<"test">,
  });

  const updateTest = useMutation(
    api.organizer.test.updateTest
  ).withOptimisticUpdate((localStore, args) => {
    const currentValue = localStore.getQuery(api.organizer.test.getTestById, {
      testId: args.testId,
    });
    if (!currentValue) return;
    localStore.setQuery(
      api.organizer.test.getTestById,
      { testId: args.testId },
      {
        ...currentValue,
        ...args.data,
      }
    );
  });

  const deleteTest = useMutation(api.organizer.test.deleteTest);

  // Separate form for Basic Information
  const basicInfoForm = useForm<Pick<DataModel["test"]["document"], "title" | "description">>({
    defaultValues: {
      title: test?.title || "",
      description: test?.description || "",
    },
  });

  // Separate form for Test Configuration
  const configForm = useForm<Pick<DataModel["test"]["document"], "showResultImmediately">>({
    defaultValues: {
      showResultImmediately: test?.showResultImmediately ?? true,
    },
  });

  useEffect(() => {
    if (test) {
      basicInfoForm.reset({
        title: test.title,
        description: test.description || "",
      });
      configForm.reset({
        showResultImmediately: test.showResultImmediately,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test?._id, test?.title, test?.description, test?.showResultImmediately]);

  // Check if Basic Information fields are dirty
  const isBasicInfoDirty = basicInfoForm.formState.isDirty;

  // Check if Test Configuration fields are dirty
  const isConfigDirty = configForm.formState.isDirty;

  const onSubmitBasicInfo = async (data: Pick<DataModel["test"]["document"], "title" | "description">) => {
    if (!test?._id) return;

    try {
      await updateTest({
        testId: test._id,
        data: {
          title: data.title,
          description: data.description || "",
          // Keep existing values for other fields
          access: test.access,
          showResultImmediately: test.showResultImmediately,
          isPublished: test.isPublished,
        },
      });
      // Reset form to mark as not dirty after successful save
      basicInfoForm.reset(data);
      toast.success("Basic information updated successfully");
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update basic information");
      toast.error(errorMessage);
      console.error("Error updating basic information:", error);
    }
  };

  const onSubmitConfig = async (data: Pick<DataModel["test"]["document"], "showResultImmediately">) => {
    if (!test?._id) return;

    try {
      await updateTest({
        testId: test._id,
        data: {
          showResultImmediately: data.showResultImmediately,
          // Keep existing values for other fields
          title: test.title,
          description: test.description || "",
          isPublished: test.isPublished,
          access: test.access,
        },
      });
      // Reset form to mark as not dirty after successful save
      configForm.reset(data);
      toast.success("Test configuration updated successfully");
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to update test configuration");
      toast.error(errorMessage);
      console.error("Error updating test configuration:", error);
    }
  };

  const handleDeleteTest = async () => {
    if (!test?._id) return;

    try {
      await deleteTest({ testId: test._id });
      toast.success("Test deleted successfully");
      navigate({ to: "/app/tests" });
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to delete test");
      toast.error(errorMessage);
      console.error("Error deleting test:", error);
    }
  };

  // Loading state
  if (test === undefined) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  // Test not found
  if (test === null) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Test not found</p>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <div className="flex flex-col gap-6">
        {/* Basic Information */}
        <form onSubmit={basicInfoForm.handleSubmit(onSubmitBasicInfo)}>
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="p-4 border-b">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <NoteIcon className="size-4 text-primary" weight="fill" />
                </div>
                <div>
                  <h3 className="text-sm font-medium">Basic Information</h3>
                  <p className="text-xs text-muted-foreground">
                    Configure the basic details of your test
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Test Title</Label>
                <Controller
                  name="title"
                  control={basicInfoForm.control}
                  rules={{
                    required: "Test title is required",
                    minLength: {
                      value: 3,
                      message: "Title must be at least 3 characters",
                    },
                  }}
                  render={({ field, fieldState }) => (
                    <div className="space-y-1">
                      <Input
                        id="title"
                        placeholder="Enter test title"
                        value={field.value || ""}
                        onChange={field.onChange}
                      />
                      {fieldState.error && (
                        <p className="text-xs text-destructive">
                          {fieldState.error.message}
                        </p>
                      )}
                    </div>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Controller
                  name="description"
                  control={basicInfoForm.control}
                  render={({ field }) => (
                    <Editor
                      placeholder="Enter test description (optional)"
                      value={field.value || ""}
                      onChange={field.onChange}
                      editorClassName="line-clamp-4 hover:line-clamp-none"
                    />
                  )}
                />
              </div>
            </div>
            <div className="px-4 py-3 border-t border flex justify-end bg-muted/30">
              <Button
                disabled={!isBasicInfoDirty}
                type="submit"
                variant={isBasicInfoDirty ? "default" : "secondary"}
                className="rounded-lg"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </form>

        {/* Test Configuration */}
        <form onSubmit={configForm.handleSubmit(onSubmitConfig)}>
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="p-4 border-b">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <GearIcon className="size-4 text-emerald-600" weight="fill" />
                </div>
                <div>
                  <h3 className="text-sm font-medium">Test Configuration</h3>
                  <p className="text-xs text-muted-foreground">
                    Configure how participants will take this test
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="showResultImmediately">Show Results</Label>
                <Controller
                  name="showResultImmediately"
                  control={configForm.control}
                  render={({ field }) => (
                    <Select
                      value={field.value ? "true" : "false"}
                      onValueChange={(value) => field.onChange(value === "true")}
                    >
                      <SelectTrigger id="showResultImmediately">
                        <SelectValue placeholder="Select when to show results" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Show Immediately</SelectItem>
                        <SelectItem value="false">Show After Review</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  Choose when participants can view their test results.
                </p>
              </div>
            </div>
            <div className="px-4 py-3 border-t border flex justify-end bg-muted/30">
              <Button
                disabled={!isConfigDirty}
                type="submit"
                variant={isConfigDirty ? "default" : "secondary"}
                className="rounded-lg"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </form>

        {/* Randomization Settings */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <ShuffleIcon className="size-4 text-violet-600" weight="fill" />
              </div>
              <div>
                <h3 className="text-sm font-medium">Randomization</h3>
                <p className="text-xs text-muted-foreground">
                  Randomize questions and answers for each participant
                </p>
              </div>
            </div>
          </div>
          <div className="p-4 space-y-4">
            {/* Randomize Questions Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="randomize-questions" className="text-sm font-medium">
                  Randomize Question Order
                </Label>
                <p className="text-xs text-muted-foreground">
                  Each participant sees questions in a different random order
                </p>
              </div>
              <Switch
                id="randomize-questions"
                checked={test.randomizeQuestions ?? false}
                onCheckedChange={async (checked) => {
                  try {
                    await updateTest({
                      testId: test._id,
                      data: {
                        title: test.title,
                        description: test.description || "",
                        access: test.access,
                        showResultImmediately: test.showResultImmediately,
                        isPublished: test.isPublished,
                        randomizeQuestions: checked,
                        randomizeAnswers: test.randomizeAnswers,
                      },
                    });
                    toast.success(checked ? "Question randomization enabled" : "Question randomization disabled");
                  } catch (error) {
                    const errorMessage = getErrorMessage(error, "Failed to update settings");
                    toast.error(errorMessage);
                  }
                }}
              />
            </div>

            <div className="border-t" />

            {/* Randomize Answers Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="randomize-answers" className="text-sm font-medium">
                  Randomize Answer Options
                </Label>
                <p className="text-xs text-muted-foreground">
                  Answer choices appear in different order for each participant
                </p>
              </div>
              <Switch
                id="randomize-answers"
                checked={test.randomizeAnswers ?? false}
                onCheckedChange={async (checked) => {
                  try {
                    await updateTest({
                      testId: test._id,
                      data: {
                        title: test.title,
                        description: test.description || "",
                        access: test.access,
                        showResultImmediately: test.showResultImmediately,
                        isPublished: test.isPublished,
                        randomizeQuestions: test.randomizeQuestions,
                        randomizeAnswers: checked,
                      },
                    });
                    toast.success(checked ? "Answer randomization enabled" : "Answer randomization disabled");
                  } catch (error) {
                    const errorMessage = getErrorMessage(error, "Failed to update settings");
                    toast.error(errorMessage);
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Test Scheduling */}
        {accessSettings && (
          <SchedulingSection
            testId={testId}
            initialStartAt={accessSettings.scheduledStartAt}
            initialEndAt={accessSettings.scheduledEndAt}
            isPublished={test?.isPublished ?? false}
          />
        )}

        {/* Duration Settings - Only show for multiple sections */}
        <DurationSection
          testId={testId}
          useSectionDurations={test?.useSectionDurations ?? false}
        />

        {/* Danger Zone */}
        <div className="rounded-2xl border border-destructive/50 bg-card overflow-hidden">
          <div className="p-4 border-b border-destructive/30">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-destructive/10 flex items-center justify-center">
                <WarningIcon className="size-4 text-destructive" weight="fill" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-destructive">Danger Zone</h3>
                <p className="text-xs text-muted-foreground">
                  Irreversible actions that will affect this test
                </p>
              </div>
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h4 className="text-sm font-medium mb-1">Delete this test</h4>
                <p className="text-xs text-muted-foreground">
                  Once you delete a test, there is no going back. Please be certain.
                </p>
              </div>
              <Button
                variant="destructive"
                className="rounded-lg"
                onClick={() => setShowDeleteDialog(true)}
              >
                <TrashIcon className="size-4" />
                Delete Test
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the test
              &quot;{test?.title || "Untitled Test"}&quot; and remove all associated data
              including questions, sections, and participant responses.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTest}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Test
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
