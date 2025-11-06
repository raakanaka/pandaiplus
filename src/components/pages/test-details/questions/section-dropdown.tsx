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
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  Pencil,
  PlusIcon,
  SaveIcon,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

type Section = {
  _id: Id<"testSection">;
  title: string | null;
  order: number;
  duration?: number;
};

interface SectionDropdownProps {
  sections: Section[];
  selectedSectionId: Id<"testSection"> | undefined;
  isReorderingMode: boolean;
  onAddSection: () => void;
  onEditSection: (sectionId: Id<"testSection">, currentTitle: string, currentDuration?: number) => void;
  onDeleteSection: (sectionId: Id<"testSection">) => void;
  onMoveSectionUp: (index: number) => void;
  onMoveSectionDown: (index: number) => void;
  onToggleReorderMode: () => void;
}

export default function SectionDropdown({
  sections,
  selectedSectionId,
  isReorderingMode,
  onAddSection,
  onEditSection,
  onDeleteSection,
  onMoveSectionUp,
  onMoveSectionDown,
  onToggleReorderMode,
}: SectionDropdownProps) {
  const navigate = useNavigate();

  const currentSection = sections.find((s) => s._id === selectedSectionId);
  const buttonText =
    sections.length === 1
      ? "Questions"
      : currentSection?.title
      ? `${currentSection.order}. ${currentSection.title}`
      : `${currentSection?.order}. Section ${currentSection?.order || 1}`;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant={"secondary"} rounded={false}>
          {buttonText} <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="start">
        {sections.length === 1 ? (
          <DropdownMenuGroup>
            <DropdownMenuLabel>Add more sections?</DropdownMenuLabel>
            <DropdownMenuItem variant="outline" onClick={onAddSection}>
              <PlusIcon /> Add Multi-section
            </DropdownMenuItem>
          </DropdownMenuGroup>
        ) : (
          <DropdownMenuGroup>
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownMenuLabel className="p-0">Sections</DropdownMenuLabel>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={onToggleReorderMode}
              >
                {isReorderingMode ? <SaveIcon /> : <ArrowUpDown />}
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
                        navigate({
                          from: "/app/tests/$testId/questions",
                          search: { selectedSectionId: section._id },
                        });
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
                                  onMoveSectionUp(index);
                                }}
                              >
                                <ArrowUp />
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
                                  onMoveSectionDown(index);
                                }}
                              >
                                <ArrowDown />
                              </Button>
                            )}
                          </>
                        ) : (
                          <>
                            <Button
                              size="icon-xxs"
                              variant={"outline"}
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditSection(
                                  section._id,
                                  section.title || "",
                                  section.duration
                                );
                              }}
                            >
                              <Pencil className="size-3" />
                            </Button>
                            <Button
                              size="icon-xxs"
                              variant={"destructive"}
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteSection(section._id);
                              }}
                            >
                              <Trash2 className="size-3 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  </DropdownMenuItem>
                );
              })}
            </AnimatePresence>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onAddSection}
              disabled={isReorderingMode}
            >
              <PlusIcon /> Add Section
            </DropdownMenuItem>
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
