import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Clock, Calendar, Check, Trash2 } from "lucide-react";
import { cn, getErrorMessage } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Editor } from "@/components/shared/editor/editor";
import { toast } from "sonner";
import { SchedulingSection } from "./access/section-scheduling";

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
  const configForm = useForm<Pick<DataModel["test"]["document"], "type" | "showResultImmediately">>({
    defaultValues: {
      type: test?.type || "self-paced",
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
        type: test.type,
        showResultImmediately: test.showResultImmediately,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test?._id, test?.title, test?.description, test?.type, test?.showResultImmediately]);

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
          type: test.type,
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

  const onSubmitConfig = async (data: Pick<DataModel["test"]["document"], "type" | "showResultImmediately">) => {
    if (!test?._id) return;

    try {
      await updateTest({
        testId: test._id,
        data: {
          type: data.type,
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
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Configure the basic details of your test
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
            </CardContent>
            <CardFooter className="px-6 py-4 flex justify-end">
              <Button
                disabled={!isBasicInfoDirty}
                type="submit"
                variant={isBasicInfoDirty ? "default" : "secondary"}
              >
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </form>

        {/* Test Configuration */}
        <form onSubmit={configForm.handleSubmit(onSubmitConfig)}>
          <Card>
            <CardHeader>
              <CardTitle>Test Configuration</CardTitle>
              <CardDescription>
                Configure how participants will take this test
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Test Type</Label>
                <Controller
                  name="type"
                  control={configForm.control}
                  render={({ field }) => (
                    <div className="grid grid-cols-2 gap-3">
                      {/* Flexible (Self-Paced) */}
                      <button
                        type="button"
                        onClick={() => field.onChange("self-paced")}
                        className={cn(
                          "relative p-3 rounded-lg border-2 text-left bg-background",
                          field.value === "self-paced"
                            ? "border-primary"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        {field.value === "self-paced" && (
                          <div className="absolute top-2 right-2">
                            <Check className="size-4" />
                          </div>
                        )}
                        <div className="flex gap-3">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-muted">
                            <Clock className="size-6" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-base mb-0.5">Flexible</div>
                            <div className="text-sm line-clamp-1 text-muted-foreground">
                              Start anytime within schedule window
                            </div>
                          </div>
                        </div>
                      </button>

                      {/* Scheduled (Live) */}
                      <button
                        type="button"
                        onClick={() => field.onChange("live")}
                        className={cn(
                          "relative p-3 rounded-lg border-2 text-left bg-background",
                          field.value === "live"
                            ? "border-primary"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        {field.value === "live" && (
                          <div className="absolute top-2 right-2">
                            <Check className="size-4" />
                          </div>
                        )}
                        <div className="flex gap-3">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-muted">
                            <Calendar className="size-6" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-base mb-0.5">Scheduled</div>
                            <div className="text-sm line-clamp-1 text-muted-foreground">
                              Everyone starts at the same time
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  Both test types can have schedule windows to control when the test is available and when it starts.
                </p>
              </div>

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
            </CardContent>
            <CardFooter className="px-6 py-4 flex justify-end">
              <Button
                disabled={!isConfigDirty}
                type="submit"
                variant={isConfigDirty ? "default" : "secondary"}
              >
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </form>

        {/* Test Scheduling */}
        {accessSettings && (
          <SchedulingSection
            testId={testId}
            initialStartAt={accessSettings.scheduledStartAt}
            initialEndAt={accessSettings.scheduledEndAt}
            isPublished={test?.isPublished ?? false}
          />
        )}

        {/* Danger Zone */}
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>
              Irreversible actions that will affect this test
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h4 className="text-sm font-medium mb-1">Delete this test</h4>
                <p className="text-sm text-muted-foreground">
                  Once you delete a test, there is no going back. Please be certain.
                </p>
              </div>
              <Button
                variant="destructive"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="size-4" />
                Delete Test
              </Button>
            </div>
          </CardContent>
        </Card>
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
