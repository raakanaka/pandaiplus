import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface BlankOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface FillInTheBlankEditorProps {
  questionText: string;
  options: BlankOption[];
  onQuestionTextChange: (text: string) => void;
  onOptionsChange: (options: BlankOption[]) => void;
  disabled?: boolean;
}

// Regex to find blank markers: {{blank:id}}
const BLANK_MARKER_REGEX = /\{\{blank:([a-zA-Z0-9_-]+)\}\}/g;
// Regex to find underscore patterns (3+ underscores)
const UNDERSCORE_PATTERN = /_{3,}/g;

/**
 * Fill in the Blank Editor
 *
 * Type naturally and use ___ (3+ underscores) to create blanks.
 * The editor shows a live preview with interactive blank inputs.
 */
export function FillInTheBlankEditor({
  questionText,
  options,
  onQuestionTextChange,
  onOptionsChange,
  disabled = false,
}: FillInTheBlankEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Convert internal format to display format (for editing)
  const toDisplayFormat = useCallback((text: string): string => {
    return text.replace(BLANK_MARKER_REGEX, "___");
  }, []);

  // Convert display format to internal format (after editing)
  const toInternalFormat = useCallback(
    (text: string, existingOptions: BlankOption[]): { text: string; options: BlankOption[] } => {
      const newOptions: BlankOption[] = [];
      let optionIndex = 0;

      const convertedText = text.replace(UNDERSCORE_PATTERN, () => {
        // Reuse existing option ID if available, otherwise create new
        const existingOption = existingOptions[optionIndex];
        const id = existingOption?.id || nanoid(5);
        const optionText = existingOption?.text || "";

        newOptions.push({
          id,
          text: optionText,
          isCorrect: true,
        });

        optionIndex++;
        return `{{blank:${id}}}`;
      });

      return { text: convertedText, options: newOptions };
    },
    []
  );

  // Parse question text into parts for rendering
  const parts = useMemo(() => {
    const result: Array<{
      type: "text" | "blank";
      content: string;
      blankId?: string;
      blankIndex?: number;
    }> = [];

    let lastIndex = 0;
    let blankIndex = 0;
    const regex = new RegExp(BLANK_MARKER_REGEX.source, "g");
    let match;

    while ((match = regex.exec(questionText)) !== null) {
      if (match.index > lastIndex) {
        result.push({
          type: "text",
          content: questionText.slice(lastIndex, match.index),
        });
      }

      result.push({
        type: "blank",
        content: match[0],
        blankId: match[1],
        blankIndex: blankIndex,
      });

      blankIndex++;
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < questionText.length) {
      result.push({
        type: "text",
        content: questionText.slice(lastIndex),
      });
    }

    return result;
  }, [questionText]);

  // Create option map for quick lookup
  const optionMap = useMemo(
    () => new Map(options.map((o) => [o.id, o])),
    [options]
  );

  // Start editing
  const handleStartEditing = useCallback(() => {
    if (disabled) return;
    setEditText(toDisplayFormat(questionText));
    setIsEditing(true);
  }, [disabled, questionText, toDisplayFormat]);

  // Finish editing
  const handleFinishEditing = useCallback(() => {
    const { text, options: newOptions } = toInternalFormat(editText, options);
    onQuestionTextChange(text);
    onOptionsChange(newOptions);
    setIsEditing(false);
  }, [editText, options, toInternalFormat, onQuestionTextChange, onOptionsChange]);

  // Handle textarea changes
  const handleTextChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setEditText(e.target.value);
    },
    []
  );

  // Handle answer change for a specific blank
  const handleAnswerChange = useCallback(
    (blankId: string, value: string) => {
      onOptionsChange(
        options.map((o) => (o.id === blankId ? { ...o, text: value } : o))
      );
    },
    [options, onOptionsChange]
  );

  // Focus textarea when entering edit mode
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      // Move cursor to end
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsEditing(false);
        setEditText("");
      } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        handleFinishEditing();
      }
    },
    [handleFinishEditing]
  );

  // Count blanks
  const blankCount = parts.filter((p) => p.type === "blank").length;
  const hasEmptyAnswers = options.some((o) => !o.text.trim());

  return (
    <div className="space-y-4">
      {/* Editor Area */}
      <div
        ref={containerRef}
        className={cn(
          "relative rounded-xl border-2 border-dashed transition-all duration-200",
          isEditing
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 cursor-text",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onClick={() => !isEditing && !disabled && handleStartEditing()}
      >
        {isEditing ? (
          /* Edit Mode - Plain textarea */
          <div className="p-4">
            <textarea
              ref={textareaRef}
              value={editText}
              onChange={handleTextChange}
              onBlur={handleFinishEditing}
              onKeyDown={handleKeyDown}
              placeholder="Type your question here. Use ___ (underscores) to create blanks..."
              className="w-full min-h-[80px] bg-transparent border-none outline-none resize-none text-base leading-[2.4] placeholder:text-muted-foreground/60"
              disabled={disabled}
            />
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
              <p className="text-xs text-muted-foreground">
                Type <code className="px-1.5 py-0.5 rounded bg-muted font-mono">___</code> to create a blank
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono">⌘↵</kbd>
                <span>to save</span>
              </div>
            </div>
          </div>
        ) : (
          /* Preview Mode - Rich display with blanks */
          <div className="p-4 min-h-[80px]">
            {questionText && parts.length > 0 ? (
              <p className="text-base leading-[2.4] min-h-[80px]">
                {parts.map((part, index) => {
                  if (part.type === "text") {
                    return <span key={index}>{part.content}</span>;
                  }

                  const option = part.blankId
                    ? optionMap.get(part.blankId)
                    : undefined;
                  const blankNum = (part.blankIndex ?? 0) + 1;
                  const answer = option?.text || "";

                  return (
                    <span
                      key={index}
                      className="relative inline-flex items-end mx-1 align-baseline"
                    >
                      {/* Number badge - top left */}
                      <span className={cn(
                        "absolute -top-2.5 -left-1 text-[9px] font-bold leading-none",
                        answer
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground"
                      )}>
                        {blankNum}
                      </span>

                      {answer ? (
                        /* Filled: Each character on its own underline */
                        <span className="inline-flex items-end gap-px">
                          {answer.split("").map((char, i) => (
                            <span
                              key={i}
                              className={cn(
                                "inline-flex flex-col items-center",
                                char === " " ? "w-2" : "w-2.5"
                              )}
                            >
                              <span className="text-emerald-700 dark:text-emerald-300 font-medium text-base leading-none">
                                {char === " " ? "\u00A0" : char}
                              </span>
                              <span className="w-full h-[1.5px] bg-emerald-500/50 mt-px" />
                            </span>
                          ))}
                        </span>
                      ) : (
                        /* Empty: Show underscores */
                        <span className="inline-flex items-end gap-px">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className="inline-flex flex-col items-center w-[9px]"
                            >
                              <span className="text-transparent text-base leading-none">_</span>
                              <span className="w-full h-[1.5px] bg-muted-foreground/40 mt-px" />
                            </span>
                          ))}
                        </span>
                      )}
                    </span>
                  );
                })}
              </p>
            ) : (
              <p className="text-muted-foreground/60 text-base">
                Enter your question here. Use ____ for blanks.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Answers Section */}
      {blankCount > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <h4 className="text-sm font-medium text-foreground">Answers</h4>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid gap-2">
            {parts
              .filter((p) => p.type === "blank")
              .map((part) => {
                const option = part.blankId
                  ? optionMap.get(part.blankId)
                  : undefined;
                const blankNum = (part.blankIndex ?? 0) + 1;

                return (
                  <div
                    key={part.blankId}
                    className="flex items-center gap-2 group"
                  >
                    <div
                      className={cn(
                        "flex items-center justify-center size-6 rounded text-[9px] font-bold shrink-0 transition-colors",
                        option?.text
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                          : "bg-muted text-muted-foreground border border-border"
                      )}
                    >
                      {blankNum}
                    </div>
                    <Input
                      value={option?.text || ""}
                      onChange={(e) =>
                        part.blankId &&
                        handleAnswerChange(part.blankId, e.target.value)
                      }
                      placeholder="Enter correct answer"
                      className={cn(
                        "flex-1 h-8 text-base transition-all",
                        option?.text
                          ? "border-emerald-500/30 focus-visible:ring-emerald-500/20"
                          : "border-dashed"
                      )}
                      disabled={disabled}
                    />
                  </div>
                );
              })}
          </div>

          <p className="text-xs text-muted-foreground">
            Answers are compared case-insensitively.
          </p>
        </div>
      )}

      {/* Validation */}
      {blankCount === 0 && questionText && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <div className="size-2 rounded-full bg-amber-500 animate-pulse" />
          <p className="text-base text-amber-700 dark:text-amber-400">
            Add at least one blank using <code className="px-1 py-0.5 rounded bg-amber-500/20 font-mono text-xs">___</code>
          </p>
        </div>
      )}

      {hasEmptyAnswers && blankCount > 0 && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <div className="size-2 rounded-full bg-amber-500 animate-pulse" />
          <p className="text-sm text-amber-700 dark:text-amber-400">
            All blanks must have a correct answer
          </p>
        </div>
      )}
    </div>
  );
}

export default FillInTheBlankEditor;
