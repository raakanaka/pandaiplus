import LayoutTransition from "@/components/layout/layout-transition";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { FilePdfIcon } from "@phosphor-icons/react/dist/csr/FilePdf";
import { useState, useRef, useEffect } from "react";
import type { DragEvent, ChangeEvent } from "react";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { FileIcon } from "@phosphor-icons/react/dist/csr/File";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { cn } from "@/lib/utils";
import { PDFPageSelector } from "@/components/shared/pdf-page-selector";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAction, useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { toast } from "sonner";
import { PDFDocument } from "pdf-lib";
import { CheckSquareIcon } from "@phosphor-icons/react/dist/csr/CheckSquare";
import { ToggleLeftIcon } from "@phosphor-icons/react/dist/csr/ToggleLeft";
import { AlignLeftIcon } from "@phosphor-icons/react/dist/csr/AlignLeft";
import { CursorIcon } from "@phosphor-icons/react/dist/csr/Cursor";
import { AnimatePresence, motion } from "motion/react";

export const Route = createFileRoute("/(organizer)/app/questions/create/import/")({
  component: () => (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Import Questions with AI | Evaly",
      },
      {
        name: "description",
        content: "Import questions from files, text, or URLs using AI",
      },
    ],
  }),
});

type Step = "content" | "configure";

const questionTypes = [
  {
    value: "multiple-choice",
    label: "Multiple Choice",
    icon: CheckSquareIcon,
  },
  {
    value: "yes-or-no",
    label: "Yes or No",
    icon: ToggleLeftIcon,
  },
  {
    value: "text-field",
    label: "Text Field",
    icon: AlignLeftIcon,
  },
  {
    value: "fill-the-blank",
    label: "Fill in the Blank",
    icon: CursorIcon,
  },
];

const questionCounts = [5, 10, 15, 20];

function RouteComponent() {
  const navigate = useNavigate();
  const generateQuestions = useAction(api.ai.questionGenerator.generateQuestions);
  const user = useQuery(api.organizer.profile.getProfile);
  const generateUploadUrl = useMutation(api.organizer.aiQuestions.generateAiQuestionPdfUploadUrl);

  const [currentStep, setCurrentStep] = useState<Step>("content");
  const [selectedPdfFile, setSelectedPdfFile] = useState<{
    file: File;
    pages: number[];
  } | null>(null);
  const [textInput, setTextInput] = useState<string>("");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [questionType, setQuestionType] = useState<string>("multiple-choice");
  const [isProcessing, setIsProcessing] = useState(false);

  const hasContent = textInput.trim() || selectedPdfFile;

  const handlePdfImport = (file: File, pages: number[]) => {
    setSelectedPdfFile({ file, pages });
  };

  const handleRemovePdf = () => {
    setSelectedPdfFile(null);
  };

  const handleContinue = () => {
    if (!hasContent) return;
    setCurrentStep("configure");
  };

  const handleBack = () => {
    if (currentStep === "configure") {
      setCurrentStep("content");
    } else {
      navigate({ to: "/app/questions/create" });
    }
  };

  const handleGenerate = async () => {
    if (!hasContent) return;

    if (!user || !user._id || !user.selectedOrganizationId) {
      toast.error("Please select an organization first");
      return;
    }

    setIsProcessing(true);

    try {
      let fileUrl: string | undefined;

      if (selectedPdfFile) {
        try {
          const arrayBuffer = await selectedPdfFile.file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer);
          const newPdfDoc = await PDFDocument.create();
          const sortedPages = [...selectedPdfFile.pages].sort((a, b) => a - b);

          for (const pageNum of sortedPages) {
            const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [pageNum - 1]);
            newPdfDoc.addPage(copiedPage);
          }

          const pdfBytes = await newPdfDoc.save();
          const newPdfBlob = new Blob([pdfBytes], { type: "application/pdf" });
          const { url: uploadUrl, key: storageKey } = await generateUploadUrl();

          const uploadResponse = await fetch(uploadUrl, {
            method: "PUT",
            body: newPdfBlob,
            headers: { "Content-Type": "application/pdf" },
          });

          if (!uploadResponse.ok) {
            throw new Error("Failed to upload file to R2");
          }

          const cdnUrl = "https://assets.evaly.io";
          fileUrl = `${cdnUrl}/${storageKey}`;
        } catch (uploadError) {
          console.error("PDF upload failed:", uploadError);
          toast.error("Failed to upload PDF. Please try again.");
          setIsProcessing(false);
          return;
        }
      }

      const result = await generateQuestions({
        prompt: textInput || "Generate questions from the uploaded content",
        fileUrl: fileUrl,
        selectedPages: selectedPdfFile?.pages,
        userId: user._id,
        organizationId: user.selectedOrganizationId,
        maxQuestions: questionCount,
        questionType: questionType,
      });

      if (result.success && result.threadId) {
        navigate({
          to: "/app/questions/create/import/$threadId",
          params: { threadId: result.threadId }
        });
      } else {
        throw new Error("Failed to start generation");
      }
    } catch (error) {
      console.error("Failed to process content:", error);
      toast.error("Failed to generate questions. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPageRange = (pages: number[]): string => {
    if (pages.length === 0) return "No pages selected";
    if (pages.length === 1) return `Page ${pages[0]}`;

    const sorted = [...pages].sort((a, b) => a - b);
    const ranges: string[] = [];
    let start = sorted[0];
    let end = sorted[0];

    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === end + 1) {
        end = sorted[i];
      } else {
        ranges.push(start === end ? `${start}` : `${start}-${end}`);
        start = sorted[i];
        end = sorted[i];
      }
    }
    ranges.push(start === end ? `${start}` : `${start}-${end}`);

    return `Pages ${ranges.join(", ")} (${pages.length} total)`;
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Back Button */}
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className="-ml-2"
        >
          <ArrowLeftIcon />
          Back
        </Button>
      </div>

      {/* Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Import Questions</h1>
        <p className="text-muted-foreground mt-1">Let AI generate questions from your content</p>
      </div>

      {/* Content */}
      <div className="space-y-4">

        {/* Main Content */}
        <AnimatePresence mode="wait" initial={false}>
        {currentStep === "content" ? (
          <motion.div
            key="content"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <ContentStep
              textInput={textInput}
              setTextInput={setTextInput}
              selectedPdfFile={selectedPdfFile}
              onPdfImport={handlePdfImport}
              onRemovePdf={handleRemovePdf}
              onContinue={handleContinue}
              formatPageRange={formatPageRange}
              hasContent={!!hasContent}
            />
          </motion.div>
        ) : (
          <motion.div
            key="configure"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <ConfigureStep
              questionType={questionType}
              setQuestionType={setQuestionType}
              questionCount={questionCount}
              setQuestionCount={setQuestionCount}
              onGenerate={handleGenerate}
              isProcessing={isProcessing}
            />
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Step 1: Content Input
function ContentStep({
  textInput,
  setTextInput,
  selectedPdfFile,
  onPdfImport,
  onRemovePdf,
  onContinue,
  formatPageRange,
  hasContent,
}: {
  textInput: string;
  setTextInput: (value: string) => void;
  selectedPdfFile: { file: File; pages: number[] } | null;
  onPdfImport: (file: File, pages: number[]) => void;
  onRemovePdf: () => void;
  onContinue: () => void;
  formatPageRange: (pages: number[]) => string;
  hasContent: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-4 space-y-4">
          {selectedPdfFile && (
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <div className="size-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <FilePdfIcon className="size-5 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{selectedPdfFile.file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatPageRange(selectedPdfFile.pages)}
                </p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={onRemovePdf}>
                <TrashIcon className="size-4" />
              </Button>
            </div>
          )}

          <textarea
            autoFocus
            className="w-full bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none resize-none overflow-y-auto min-h-[60px] max-h-[30vh] text-sm placeholder:text-muted-foreground"
            placeholder={selectedPdfFile
              ? "Add instructions or context for the AI (optional)..."
              : "Describe what questions you want to generate, or paste content to extract questions from..."}
            rows={2}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              target.style.height = Math.min(target.scrollHeight, window.innerHeight * 0.3) + "px";
            }}
          />
        </div>

        <div className="px-4 py-3 border-t bg-muted/30 flex items-center justify-between">
          <DialogImportFile onImport={onPdfImport} existingPdf={selectedPdfFile} />
          <Button onClick={onContinue} disabled={!hasContent}>
            Continue
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>
      </div>

      <details className="rounded-xl border bg-muted/30 group">
        <summary className="p-4 text-sm font-medium cursor-pointer list-none flex items-center justify-between select-none">
          Tips for better results
          <CaretDownIcon className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <ul className="px-4 pb-4 space-y-1 text-sm text-muted-foreground">
          <li>• Be specific about the topic and difficulty level</li>
          <li>• Upload a PDF to extract questions from existing content</li>
          <li>• Include context about the subject matter</li>
        </ul>
      </details>
    </div>
  );
}

// Step 2: Configure Generation
function ConfigureStep({
  questionType,
  setQuestionType,
  questionCount,
  setQuestionCount,
  onGenerate,
  isProcessing,
}: {
  questionType: string;
  setQuestionType: (value: string) => void;
  questionCount: number;
  setQuestionCount: (value: number) => void;
  onGenerate: () => void;
  isProcessing: boolean;
}) {
  return (
    <div className="space-y-5">
      {/* Question Type */}
      <div className="space-y-2">
        <label className="text-sm text-muted-foreground">Question Type</label>
        <div className="grid grid-cols-2 gap-2">
          {questionTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = questionType === type.value;
            return (
              <button
                key={type.value}
                type="button"
                onClick={() => setQuestionType(type.value)}
                className={cn(
                  "relative flex items-center gap-3 p-3 rounded-lg border text-left transition-all duration-150",
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-border/80 hover:bg-muted/50"
                )}
              >
                <div className={cn(
                  "flex-shrink-0",
                  isSelected ? "text-primary" : "text-muted-foreground"
                )}>
                  <Icon size={20} weight="duotone" />
                </div>
                <span className={cn(
                  "text-sm font-medium",
                  isSelected ? "text-foreground" : "text-muted-foreground"
                )}>
                  {type.label}
                </span>
                {isSelected && (
                  <div className="absolute top-2 right-2 size-4 bg-primary rounded-full flex items-center justify-center">
                    <CheckIcon size={10} className="text-primary-foreground" weight="bold" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Count */}
      <div className="space-y-2">
        <label className="text-sm text-muted-foreground">Number of Questions</label>
        <div className="flex gap-2">
          {questionCounts.map((count) => {
            const isSelected = questionCount === count;
            return (
              <button
                key={count}
                type="button"
                onClick={() => setQuestionCount(count)}
                className={cn(
                  "flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all duration-150",
                  isSelected
                    ? "border-primary bg-primary/5 text-foreground"
                    : "border-border hover:border-border/80 hover:bg-muted/50 text-muted-foreground"
                )}
              >
                {count}
              </button>
            );
          })}
        </div>
      </div>

      {/* Generate Button */}
      <Button
        onClick={onGenerate}
        loading={isProcessing}
        loadingText="Generating..."
        size="lg"
        className="w-full"
      >
        <SparkleIcon weight="fill" />
        Generate {questionCount} Questions
      </Button>
    </div>
  );
}

// PDF Import Dialog
interface DialogImportFileProps {
  onImport: (file: File, pages: number[]) => void;
  existingPdf: { file: File; pages: number[] } | null;
}

const DialogImportFile = ({ onImport, existingPdf }: DialogImportFileProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [showPdfPageSelector, setShowPdfPageSelector] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && existingPdf) {
      setSelectedFile(existingPdf.file);
      setSelectedPages(existingPdf.pages);
      setShowPdfPageSelector(true);
    }
  }, [isOpen, existingPdf]);

  const SUPPORTED_FORMATS = {
    'application/pdf': { icon: FilePdfIcon, color: 'text-red-500' }
  };

  const getFileIcon = (file: File) => {
    const format = SUPPORTED_FORMATS[file.type as keyof typeof SUPPORTED_FORMATS];
    if (format) {
      const Icon = format.icon;
      return <Icon className={cn("size-5", format.color)} />;
    }
    return <FileIcon className="size-5 text-gray-400" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const isPDF = (file: File): boolean => {
    return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  };

  const validateFile = (file: File): boolean => {
    const MAX_SIZE = 20 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setFileError("File size must be less than 20MB");
      return false;
    }
    if (!isPDF(file)) {
      setFileError("Please upload a PDF file");
      return false;
    }
    setFileError("");
    return true;
  };

  const handleFileSelect = (file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
      if (isPDF(file)) {
        setShowPdfPageSelector(true);
      } else {
        setShowPdfPageSelector(false);
        setSelectedPages([]);
      }
    }
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleImport = async () => {
    if (selectedFile && selectedPages.length > 0) {
      try {
        onImport(selectedFile, selectedPages);
        setIsOpen(false);
        resetDialog();
      } catch (error) {
        console.error("Error processing PDF:", error);
        setFileError("Failed to process PDF. Please try again.");
      }
    }
  };

  const resetDialog = () => {
    setSelectedFile(null);
    setSelectedPages([]);
    setShowPdfPageSelector(false);
    setFileError("");
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) resetDialog();
    }}>
      <DialogTrigger asChild>
        <Button variant="secondary-outline" size="sm">
          <FilePdfIcon />
          {existingPdf ? "Change PDF" : "Import PDF"}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            {showPdfPageSelector ? "Select PDF Pages" : "Import PDF File"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {showPdfPageSelector && selectedFile ? (
            <>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <FilePdfIcon className="size-5 text-red-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowPdfPageSelector(false);
                    setSelectedFile(null);
                    setSelectedPages([]);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  Change File
                </Button>
              </div>
              <PDFPageSelector
                file={selectedFile}
                selectedPages={selectedPages}
                onPagesSelected={setSelectedPages}
              />
            </>
          ) : (
            <>
              <div
                className={cn(
                  "relative border-2 border-dashed rounded-lg transition-all duration-200",
                  isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 bg-secondary/50",
                  selectedFile && !showPdfPageSelector && "border-solid border-primary/50 bg-primary/5",
                  fileError && "border-destructive"
                )}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,application/pdf"
                  onChange={handleFileInputChange}
                />

                {selectedFile && !showPdfPageSelector ? (
                  <div className="p-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">{getFileIcon(selectedFile)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{selectedFile.name}</p>
                        <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          setSelectedFile(null);
                          setFileError("");
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                      >
                        <TrashIcon className="size-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="p-20 text-center cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="flex justify-center mb-4">
                      <div className={cn(
                        "rounded-2xl p-6 transition-colors",
                        isDragging ? "bg-primary/10" : "bg-secondary"
                      )}>
                        <UploadIcon className={cn(
                          "size-10 transition-colors",
                          isDragging ? "text-primary" : "text-muted-foreground"
                        )} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="font-medium">
                        {isDragging ? "Drop your file here" : "Drag and drop your file here"}
                      </p>
                      <p className="text-muted-foreground">
                        or <span className="text-primary font-medium">click to browse</span>
                      </p>
                      <p className="text-sm mt-4 text-muted-foreground">
                        Supports PDF files up to 20MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
              {fileError && (
                <div className="rounded-lg bg-destructive/10 p-3">
                  <p className="text-sm text-destructive">{fileError}</p>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button onClick={resetDialog} variant="secondary">
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!selectedFile || !!fileError || (isPDF(selectedFile) && showPdfPageSelector && selectedPages.length === 0)}
          >
            {showPdfPageSelector
              ? `Import ${selectedPages.length} Page${selectedPages.length !== 1 ? 's' : ''}`
              : 'Import'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
