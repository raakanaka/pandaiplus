import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { useMutation } from "convex/react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

type DurationSectionProps = {
  testId: string;
  useSectionDurations: boolean;
};

export function DurationSection({
  testId,
  useSectionDurations,
}: DurationSectionProps) {
  const sections = useQuery(api.organizer.testSection.getByTestId, {
    testId: testId as Id<"test">,
  });

  const toggleUseSectionDurations = useMutation(
    api.organizer.test.toggleUseSectionDurations
  );
  const updateSection = useMutation(api.organizer.testSection.update);

  // Track local duration changes
  const [localDurations, setLocalDurations] = useState<
    Record<string, number | undefined>
  >({});

  const handleToggleDurationMode = async (enabled: boolean) => {
    try {
      await toggleUseSectionDurations({
        testId: testId as Id<"test">,
        useSectionDurations: enabled,
      });
      setLocalDurations({}); // Clear local changes when toggling
      toast.success(
        enabled
          ? "Per-section durations enabled"
          : "Per-section durations disabled"
      );
    } catch (error) {
      const errorMessage = getErrorMessage(
        error,
        "Failed to update duration mode"
      );
      toast.error(errorMessage);
      console.error("Error updating duration mode:", error);
    }
  };

  const handleSaveDurations = async () => {
    if (!sections) return;

    try {
      // Update all sections with local changes
      await Promise.all(
        Object.entries(localDurations).map(([sectionId, duration]) => {
          const section = sections.find((s) => s._id === sectionId);
          if (!section) return Promise.resolve();

          return updateSection({
            sectionId: sectionId as Id<"testSection">,
            data: {
              title: section.title || "",
              duration,
            },
          });
        })
      );

      setLocalDurations({}); // Clear local changes after save
      toast.success("Section durations saved");
    } catch (error) {
      const errorMessage = getErrorMessage(
        error,
        "Failed to save section durations"
      );
      toast.error(errorMessage);
      console.error("Error saving section durations:", error);
    }
  };

  // Check if there are unsaved changes
  const hasUnsavedDurations = Object.keys(localDurations).length > 0;

  // Only show for multiple sections
  if (!sections || sections.length <= 1) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row justify-between items-center">
        <div>
          <CardTitle>Duration Settings</CardTitle>
          <CardDescription>
            Set time limits for each section or use schedule window
          </CardDescription>
        </div>

        <div className="flex flex-row gap-2">
          {useSectionDurations ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleToggleDurationMode(false)}
              >
                Disable
              </Button>
              <Button
                type="button"
                onClick={handleSaveDurations}
                disabled={!hasUnsavedDurations}
              >
                Save Durations
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={() => handleToggleDurationMode(true)}
            >
              <PlusIcon className="size-4 mr-1" />
              Enable
            </Button>
          )}
        </div>
      </CardHeader>
      {useSectionDurations && (
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Section</TableHead>
                <TableHead className="w-20">Duration</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sections.map((section, index) => {
                const currentValue =
                  localDurations[section._id] !== undefined
                    ? localDurations[section._id]
                    : section.duration;

                return (
                  <TableRow key={section._id}>
                    <TableCell className="py-2 pr-4">
                      <Label className="text-sm font-normal">
                        {section.title || `Section ${index + 1}`}
                      </Label>
                    </TableCell>
                    <TableCell className="py-2 w-20">
                      <Input
                        type="number"
                        min="1"
                        placeholder="0"
                        value={currentValue ?? ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "") {
                            setLocalDurations((prev) => ({
                              ...prev,
                              [section._id]: undefined,
                            }));
                          } else {
                            const numValue = parseInt(value);
                            if (!isNaN(numValue) && numValue >= 0) {
                              setLocalDurations((prev) => ({
                                ...prev,
                                [section._id]: numValue,
                              }));
                            }
                          }
                        }}
                        className="w-20 h-9"
                      />
                    </TableCell>
                    <TableCell className="py-2 pl-2 w-16">
                      <span className="text-sm text-muted-foreground">
                        Minutes
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      )}
    </Card>
  );
}
