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
import { Clock, Calendar, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { DataModel, Id } from "@convex/_generated/dataModel";
import { useParams } from "@tanstack/react-router";
import { Editor } from "@/components/shared/editor/editor";
import { toast } from "sonner";

export default function SettingsPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });

  const test = useQuery(api.organizer.test.getTestById, {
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

  const {
    reset,
    control,
    formState: { dirtyFields },
    handleSubmit,
  } = useForm<DataModel["test"]["document"]>({
    defaultValues: test || undefined,
  });

  useEffect(() => {
    if (test) {
      reset(test, { keepDefaultValues: false });
    }
  }, [test, reset]);

  // Check if Basic Information fields are dirty
  const isBasicInfoDirty = !!(dirtyFields.title || dirtyFields.description);

  // Check if Test Configuration fields are dirty
  const isConfigDirty = !!(
    dirtyFields.type ||
    dirtyFields.showResultImmediately ||
    dirtyFields.access
  );

  const onSubmitBasicInfo = async (data: DataModel["test"]["document"]) => {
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
      toast.success("Basic information updated successfully");
    } catch (error) {
      toast.error("Failed to update basic information");
      console.error(error);
    }
  };

  const onSubmitConfig = async (data: DataModel["test"]["document"]) => {
    if (!test?._id) return;

    try {
      await updateTest({
        testId: test._id,
        data: {
          type: data.type,
          access: data.access,
          showResultImmediately: data.showResultImmediately,
          // Keep existing values for other fields
          title: test.title,
          description: test.description || "",
          isPublished: test.isPublished,
        },
      });
      toast.success("Test configuration updated successfully");
    } catch (error) {
      toast.error("Failed to update test configuration");
      console.error(error);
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
        <form onSubmit={handleSubmit(onSubmitBasicInfo)}>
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
                  control={control}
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
                  control={control}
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
            <CardFooter className="border-t px-6 py-4 flex justify-end">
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
        <form onSubmit={handleSubmit(onSubmitConfig)}>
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
                  control={control}
                  render={({ field }) => (
                    <div className="grid grid-cols-2 gap-3">
                      {/* Self-Paced */}
                      <button
                        type="button"
                        onClick={() => field.onChange("self-paced")}
                        className={cn(
                          "relative p-3 rounded-lg border-2 transition-all text-left",
                          field.value === "self-paced"
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        {field.value === "self-paced" && (
                          <div className="absolute top-2 right-2">
                            <Check className="size-4 text-primary" />
                          </div>
                        )}
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-muted">
                            <Clock className="size-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm mb-0.5">Self-paced</div>
                            <div className="text-xs text-muted-foreground line-clamp-1">
                              Participants take test anytime
                            </div>
                          </div>
                        </div>
                      </button>

                      {/* Live */}
                      <button
                        type="button"
                        onClick={() => field.onChange("live")}
                        className={cn(
                          "relative p-3 rounded-lg border-2 transition-all text-left",
                          field.value === "live"
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        {field.value === "live" && (
                          <div className="absolute top-2 right-2">
                            <Check className="size-4 text-primary" />
                          </div>
                        )}
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-muted">
                            <Calendar className="size-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm mb-0.5">Live</div>
                            <div className="text-xs text-muted-foreground line-clamp-1">
                              Scheduled time for everyone
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="showResultImmediately">Show Results</Label>
                <Controller
                  name="showResultImmediately"
                  control={control}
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

              <div className="space-y-2">
                <Label htmlFor="access">Access Control</Label>
                <Controller
                  name="access"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value || "public"}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger id="access">
                        <SelectValue placeholder="Select access type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  Public: Anyone with the link can access. Private: Only invited participants.
                </p>
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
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
      </div>
    </div>
  );
}
