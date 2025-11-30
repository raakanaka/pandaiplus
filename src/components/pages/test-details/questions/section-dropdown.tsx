import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Id } from "@convex/_generated/dataModel";
import { useNavigate } from "@tanstack/react-router";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { ArrowsDownUpIcon } from "@phosphor-icons/react/dist/csr/ArrowsDownUp";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { FloppyDiskIcon } from "@phosphor-icons/react/dist/csr/FloppyDisk";
import { AnimatePresence, motion } from "motion/react";
import { useState, useMemo } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { toast } from "sonner";
import DeleteSectionDialog from "./delete-section-dialog";

type Section = {
  _id: Id<"testSection">;
  title: string | null;
  order: number;
  duration?: number;
};

interface SectionDropdownProps {
  sections: Section[];
  selectedSectionId: Id<"testSection"> | undefined;
  testId: Id<"test">;
}

/**
 * Utility: Get display text for section button
 */
function getSectionButtonText(sections: Section[], currentSection: Section | undefined): string {
  if (sections.length === 1) return "Questions";

  if (currentSection?.title) {
    return `${currentSection.order}. ${currentSection.title}`;
  }

  return `${currentSection?.order}. Section ${currentSection?.order || 1}`;
}

/**
 * Hook: Manage section reordering state and mutations
 */
function useSectionReordering() {
  const [isReorderingMode, setIsReorderingMode] = useState(false);
  const changeSectionOrder = useMutation(api.organizer.testSection.changeOrder);

  const moveSectionUp = async (sections: Section[], currentIndex: number) => {
    if (currentIndex === 0) return;

    const currentSection = sections[currentIndex];
    const previousSection = sections[currentIndex - 1];

    await changeSectionOrder({
      sectionIds: [
        { sectionId: previousSection._id, order: previousSection.order + 1 },
        { sectionId: currentSection._id, order: previousSection.order },
      ],
    });
  };

  const moveSectionDown = async (sections: Section[], currentIndex: number) => {
    if (currentIndex === sections.length - 1) return;

    const currentSection = sections[currentIndex];
    const nextSection = sections[currentIndex + 1];

    await changeSectionOrder({
      sectionIds: [
        { sectionId: nextSection._id, order: nextSection.order - 1 },
        { sectionId: currentSection._id, order: nextSection.order },
      ],
    });
  };

  const toggleReorderMode = () => setIsReorderingMode(!isReorderingMode);

  return {
    isReorderingMode,
    moveSectionUp,
    moveSectionDown,
    toggleReorderMode,
  };
}

/**
 * Hook: Manage section creation
 */
function useSectionCreation(testId: Id<"test">) {
  const navigate = useNavigate();
  const createSection = useMutation(api.organizer.testSection.create);

  const addSection = async () => {
    try {
      const newSectionId = await createSection({ testId });
      toast.success("Section added successfully");
      navigate({
        from: "/app/tests/$testId/questions",
        // @ts-ignore
        search: { selectedSectionId: newSectionId },
      });
    } catch (error) {
      toast.error("Failed to add section");
      console.error(error);
    }
  };

  return { addSection };
}

/**
 * Hook: Manage section selection
 */
function useSectionSelection() {
  const navigate = useNavigate();

  const selectSection = (sectionId: Id<"testSection">) => {
    navigate({
      from: "/app/tests/$testId/questions",
      // @ts-ignore
      search: { selectedSectionId: sectionId },
    });
  };

  return { selectSection };
}

export default function SectionDropdown({
  sections,
  selectedSectionId,
  testId,
}: SectionDropdownProps) {
  const { isReorderingMode, moveSectionUp, moveSectionDown, toggleReorderMode } =
    useSectionReordering();
  const { addSection } = useSectionCreation(testId);
  const { selectSection } = useSectionSelection();

  const currentSection = useMemo(
    () => sections.find((s) => s._id === selectedSectionId),
    [sections, selectedSectionId]
  );

  const buttonText = useMemo(
    () => getSectionButtonText(sections, currentSection),
    [sections, currentSection]
  );

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant={"secondary"} rounded={false}>
          {buttonText} <CaretDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-72" align="start">
        {sections.length === 1 ? (
          <DropdownMenuGroup>
            <div className="px-2 py-3">
              <DropdownMenuLabel className="text-base font-semibold mb-1">
                Organize into sections
              </DropdownMenuLabel>
              <p className="text-sm text-muted-foreground mb-3 px-2">
                Split your test into multiple sections to better organize questions and control timing.
              </p>
              <DropdownMenuItem
                variant="outline"
                onClick={addSection}
                className="font-medium"
              >
                <PlusIcon weight="bold" /> Create sections
              </DropdownMenuItem>
            </div>
          </DropdownMenuGroup>
        ) : (
          <DropdownMenuGroup>
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownMenuLabel className="p-0">Sections</DropdownMenuLabel>
              <Button variant="ghost" size="icon-xs" onClick={toggleReorderMode}>
                {isReorderingMode ? <FloppyDiskIcon /> : <ArrowsDownUpIcon />}
              </Button>
            </div>
            <AnimatePresence mode="popLayout">
              {sections.map((section, index) => {
                const isActive = selectedSectionId === section._id;
                return (
                  <DropdownMenuItem
                    key={section._id}
                    onClick={() => {
                      if (!isReorderingMode) {
                        selectSection(section._id);
                      }
                    }}
                    className={cn(
                      "flex items-center justify-between group",
                      isReorderingMode && "cursor-default"
                    )}
                    variant={isActive ? "secondary" : "default"}
                    asChild
                  >
                    <motion.div
                      layout
                      exit={{ opacity: 0, y: -10 }}
                      transition={{
                        layout: { duration: 0.3, ease: "easeInOut" },
                        opacity: { duration: 0.2 },
                        y: { duration: 0.2 },
                      }}
                    >
                      <span className="flex-1 flex items-center gap-2">
                        {section.title
                          ? `${section.order}. ${section.title}`
                          : `${section.order}. Section ${section.order}`}
                      </span>
                      <div
                        className={cn(
                          "flex items-center gap-1",
                          isReorderingMode
                            ? "opacity-100"
                            : isActive
                              ? "opacity-100 text-primary-foreground"
                              : "opacity-0 group-hover:opacity-100"
                        )}
                      >
                        {isReorderingMode ? (
                          <>
                            {index !== 0 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon-xxs"
                                rounded={false}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveSectionUp(sections, index);
                                }}
                              >
                                <ArrowUpIcon />
                              </Button>
                            )}
                            {index !== sections.length - 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon-xxs"
                                rounded={false}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveSectionDown(sections, index);
                                }}
                              >
                                <ArrowDownIcon />
                              </Button>
                            )}
                          </>
                        ) : (
                          <div onClick={(e) => e.stopPropagation()}>
                            <DeleteSectionDialog sectionId={section._id} testId={testId} />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </DropdownMenuItem>
                );
              })}
            </AnimatePresence>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={addSection} disabled={isReorderingMode}>
              <PlusIcon /> Add Section
            </DropdownMenuItem>
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
