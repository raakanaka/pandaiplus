import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { cn } from "@/lib/utils";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { DotsThreeVerticalIcon } from "@phosphor-icons/react/dist/csr/DotsThreeVertical";
import { CursorIcon } from "@phosphor-icons/react/dist/csr/Cursor";
import { motion } from "motion/react";
import { useState } from "react";
import type { FunctionReturnType } from "convex/server";
import { api } from "@convex/_generated/api";
import type { MenuAction } from "./question-card.types";
import { FillInTheBlankPreview } from "./fill-in-the-blank-display";
import { RichContentRenderer } from "./rich-content-renderer";
import { questionTypes } from "@/lib/question-type";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { MicrophoneIcon } from "@phosphor-icons/react/dist/csr/Microphone";
import { VideoIcon } from "@phosphor-icons/react/dist/csr/Video";
import { TextAaIcon } from "@phosphor-icons/react/dist/csr/TextAa";
import { Image } from "@/components/ui/image";
import { ImageIcon } from "@phosphor-icons/react/dist/csr/Image";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { SpeakerSimpleHighIcon } from "@phosphor-icons/react/dist/csr/SpeakerSimpleHigh";
import { SlidersIcon } from "@phosphor-icons/react/dist/csr/Sliders";
import { ListNumbersIcon } from "@phosphor-icons/react/dist/csr/ListNumbers";
import { AudioPlayer } from "@/components/ui/audio-player";

type Question = FunctionReturnType<
  typeof api.organizer.testSection.getByTestId
>[number]["questions"][number];

interface QuestionCardProps {
  question: Question;
  index: number;
  totalQuestions: number;

  // Action handlers
  onCardClick: () => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  onEdit?: () => void;
  onDelete?: () => void;

  // Adaptive menu system (new)
  menus?: MenuAction[];

  // Display mode
  mode?: "editable" | "readonly";
  isDeleting?: boolean;

  // Customization
  hoverText?: string;
  questionTextClamp?: number | false;

  // Styling
  className?: string;
}

export default function QuestionCard({
  question,
  index,
  totalQuestions,
  onCardClick,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
  menus,
  mode = "editable",
  isDeleting = false,
  hoverText,
  questionTextClamp = 4,
  className,
}: QuestionCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentAlert, setCurrentAlert] = useState<MenuAction["alert"] | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void | Promise<void>) | null>(null);

  const isReadonly = mode === "readonly";
  const canMoveUp = index > 0;
  const canMoveDown = index < totalQuestions - 1;

  const defaultHoverText = isReadonly ? "Click to view" : "Click to see details";

  const displayHoverText = hoverText ?? defaultHoverText;

  const questionClampClass =
    questionTextClamp !== false ? `line-clamp-${questionTextClamp}` : "";

  const handleDeleteConfirm = () => {
    if (onDelete) {
      onDelete();
      setShowDeleteDialog(false);
    }
  };

  const handleMenuAction = (action: MenuAction) => {
    if (action.alert) {
      // Show alert confirmation
      setCurrentAlert(action.alert);
      setPendingAction(() => action.onClick);
    } else {
      // Execute immediately
      action.onClick();
    }
  };

  const handleAlertConfirm = () => {
    if (pendingAction) {
      pendingAction();
    }
    setCurrentAlert(null);
    setPendingAction(null);
  };

  const handleAlertCancel = () => {
    setCurrentAlert(null);
    setPendingAction(null);
  };

  // Filter menus based on showWhen and hidden
  const visibleMenus = menus?.filter((menu) => {
    if (menu.hidden) return false;
    if (menu.showWhen) return menu.showWhen(question);
    return true;
  }) ?? [];

  // Determine if we should show menu (custom menus or legacy handlers)
  const hasLegacyActions = onEdit || onDelete;
  const hasCustomMenus = visibleMenus.length > 0;
  const showMenu = !isReadonly && (hasLegacyActions || hasCustomMenus);

  return (
    <motion.div
      onClick={onCardClick}
      layout
      exit={{ opacity: 0, y: -10 }}
      transition={{
        layout: { duration: 0.3, ease: "easeOut" },
        opacity: { duration: 0.2 },
        y: { duration: 0.2 },
      }}
      className={cn(
        "p-4 rounded-lg group border cursor-default text-start",
        isReadonly ? "" : "hover:border-primary/35",
        className
      )}
    >
      {/* Question Header */}
      <div className="flex flex-row gap-2 items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="xs" rounded={false}>
            Question {question.order}
          </Button>
          {question.type && questionTypes[question.type as keyof typeof questionTypes] && (
            <span className="text-xs text-muted-foreground">
              {questionTypes[question.type as keyof typeof questionTypes].label}
            </span>
          )}
        </div>

        <div className="flex flex-row gap-1 md:gap-2 items-center">
          <Badge
            variant="secondary"
            className="hidden md:flex opacity-0 mr-2 group-hover:opacity-100 transition-opacity duration-100"
          >
            <CursorIcon size={16} /> {displayHoverText}
          </Badge>

          {!isReadonly && onMoveUp && canMoveUp && (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onMoveUp(index);
              }}
              variant="secondary"
              size="icon-xs"
              rounded={false}
              className="md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-100"
            >
              <ArrowUpIcon />
            </Button>
          )}

          {!isReadonly && onMoveDown && canMoveDown && (
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onMoveDown(index);
              }}
              variant="secondary"
              size="icon-xs"
              rounded={false}
              className="md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-100"
            >
              <ArrowDownIcon />
            </Button>
          )}

          {showMenu && (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  rounded={false}
                  onClick={(e) => e.stopPropagation()}
                >
                  <DotsThreeVerticalIcon className="size-4" weight="bold"/>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48" align="end">
                {visibleMenus.map((menu, idx) => {
                  const Icon = menu.icon;
                  return (
                    <DropdownMenuItem
                      key={idx}
                      variant={menu.variant}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMenuAction(menu);
                      }}
                      disabled={menu.disabled}
                    >
                      <Icon className="mr-2" size={16} />
                      {menu.title}
                    </DropdownMenuItem>
                  );
                })}

                {onEdit && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit();
                    }}
                  >
                    Edit
                  </DropdownMenuItem>
                )}

                {onDelete && (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDeleteDialog(true);
                    }}
                    disabled={isDeleting}
                  >
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Question Text */}
      {question.type === "fill-the-blank" ? (
        /* Fill in the Blank: Show question with inline blanks */
        <div className={cn("mt-2 text-sm", questionClampClass)}>
          {!question.question || question.question === "" ? (
            <p className="text-muted-foreground italic">
              No question content. Click to edit.
            </p>
          ) : (
            <FillInTheBlankPreview
              questionText={question.question}
              options={question.options || []}
              showAnswers={true}
            />
          )}
        </div>
      ) : (
        /* Standard HTML question content */
        !question.question || question.question === "<p></p>" ? (
          <p className="mt-2 text-muted-foreground italic">
            No question content. Click to edit.
          </p>
        ) : (
          <RichContentRenderer
            content={question.question}
            className={cn("mt-2", questionClampClass)}
          />
        )
      )}

      {/* Question Options - Image Choice */}
      {question.type === "image-choice" &&
        question.options &&
        question.options.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {question.options.map((option, optionIndex) => (
              <div
                key={option.id}
                className={cn(
                  "relative size-[100px] rounded-md overflow-hidden border border-border",
                  option.isCorrect && "outline-2 outline-primary outline-offset-2"
                )}
              >
                {option.mediaUrl ? (
                  <Image
                    src={option.mediaUrl}
                    alt={option.text || `Option ${optionIndex + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted/50 flex items-center justify-center">
                    <ImageIcon className="size-6 text-muted-foreground" />
                  </div>
                )}
                {option.isCorrect && (
                  <>
                    <div className="absolute top-1 right-1 size-5 rounded-full bg-primary shadow-[0_0_0_2px_white,0_2px_4px_rgba(0,0,0,0.3)] flex items-center justify-center">
                      <CheckIcon className="size-3 text-primary-foreground" weight="bold" />
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

      {/* Question Options - Audio Choice */}
      {question.type === "audio-choice" &&
        question.options &&
        question.options.length > 0 && (
          <div className="flex flex-col gap-3 mt-4">
            {question.options.map((option, optionIndex) => (
              <div
                key={option.id}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border",
                  option.isCorrect
                    ? "border-primary bg-primary/5"
                    : "border-border"
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <div className={cn(
                  "flex items-center justify-center size-8 rounded-full shrink-0",
                  option.isCorrect ? "bg-primary" : "bg-muted"
                )}>
                  {option.isCorrect ? (
                    <CheckIcon className="size-4 text-primary-foreground" weight="bold" />
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                  )}
                </div>
                {option.mediaUrl ? (
                  <div className="flex-1 flex flex-col gap-1">
                    {option.text && (
                      <span className="text-sm font-medium">{option.text}</span>
                    )}
                    <AudioPlayer
                      src={option.mediaUrl}
                      className="max-w-full"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground italic">
                    <SpeakerSimpleHighIcon className="size-4" />
                    <span>No audio uploaded</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

      {/* Question Options (for text-based choice types) */}
      {question.type !== "fill-the-blank" &&
        question.type !== "image-choice" &&
        question.type !== "audio-choice" &&
        question.type !== "ranking" &&
        question.options &&
        question.options.length > 0 && (
          <div className="flex flex-col gap-1 mt-4">
            {question.options.map((option, optionIndex) => (
              <div
                key={option.id}
                className={cn(
                  "flex flex-row gap-2",
                  option.isCorrect ? "text-primary" : "text-muted-foreground"
                )}
              >
                <p
                  className={cn(
                    "text-muted-foreground",
                    option.isCorrect
                      ? "text-primary font-medium"
                      : "text-muted-foreground"
                  )}
                >
                  {String.fromCharCode(65 + optionIndex).toLocaleLowerCase()}.
                </p>
                <p className="line-clamp-1">{option.text}</p>
              </div>
            ))}
          </div>
        )}

      {/* Participant Preview (for non-option types) */}
      {question.type === "file-upload" && (
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <UploadIcon className="size-4" />
          <span>Participant will upload a file</span>
        </div>
      )}
      {question.type === "audio-response" && (
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <MicrophoneIcon className="size-4" />
          <span>Participant will record audio (max 10 min)</span>
        </div>
      )}
      {question.type === "video-response" && (
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <VideoIcon className="size-4" />
          <span>Participant will record video (max 10 min)</span>
        </div>
      )}
      {question.type === "text-field" && (
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <TextAaIcon className="size-4" />
          <span>Participant will type their answer</span>
        </div>
      )}
      {question.type === "likert-scale" && (
        <LikertScalePreview settings={question.settings} />
      )}
      {question.type === "slider-scale" && (
        <SliderScaleCardPreview settings={question.settings} />
      )}
      {question.type === "ranking" && (
        <RankingCardPreview options={question.options} />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Question</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              question.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Custom Menu Action Alert Dialog */}
      <AlertDialog open={!!currentAlert} onOpenChange={(open) => !open && handleAlertCancel()}>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>{currentAlert?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {currentAlert?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleAlertCancel}>
              {currentAlert?.cancelButton || "Cancel"}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleAlertConfirm}>
              {currentAlert?.confirmButton || "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}

// Default Likert scale labels
const DEFAULT_LIKERT_LABELS: Record<number, string[]> = {
  3: ["Disagree", "Neutral", "Agree"],
  4: ["Strongly Disagree", "Disagree", "Agree", "Strongly Agree"],
  5: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
  7: ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"],
};

/**
 * Likert Scale Preview for Question Card
 */
function LikertScalePreview({ settings }: { settings?: Question["settings"] }) {
  const scalePoints = settings?.likertScalePoints ?? 5;
  const labels = settings?.likertLabels || DEFAULT_LIKERT_LABELS[scalePoints] || [];

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-1.5">
        {labels.map((label, index) => (
          <Button
            key={index}
            type="button"
            variant="secondary"
            size="xs"
            rounded
            disabled
            className="cursor-default opacity-70 pointer-events-none"
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}

/**
 * Slider Scale Preview for Question Card
 */
function SliderScaleCardPreview({ settings }: { settings?: Question["settings"] }) {
  const min = settings?.sliderMin ?? 0;
  const max = settings?.sliderMax ?? 10;
  const minLabel = settings?.sliderMinLabel;
  const maxLabel = settings?.sliderMaxLabel;

  return (
    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
      <SlidersIcon className="size-4" />
      <span>
        {minLabel || min} - {maxLabel || max}
      </span>
    </div>
  );
}

/**
 * Ranking Preview for Question Card
 */
function RankingCardPreview({ options }: { options?: Question["options"] }) {
  if (!options || options.length === 0) {
    return (
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <ListNumbersIcon className="size-4" />
        <span>No items defined</span>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-1">
      {options.slice(0, 5).map((option, index) => (
        <div
          key={option.id}
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <span className="text-xs font-medium text-primary">#{index + 1}</span>
          <span className="line-clamp-1">{option.text || `Item ${index + 1}`}</span>
        </div>
      ))}
      {options.length > 5 && (
        <span className="text-xs text-muted-foreground">
          +{options.length - 5} more items
        </span>
      )}
    </div>
  );
}
