import LayoutTransition from "@/components/layout/layout-transition";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { FilePdfIcon } from "@phosphor-icons/react/dist/csr/FilePdf";
import { SpinnerGapIcon } from "@phosphor-icons/react/dist/csr/SpinnerGap";
import { useState, useRef, useEffect } from "react";
import type { DragEvent, ChangeEvent } from "react";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { FileIcon } from "@phosphor-icons/react/dist/csr/File";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { PaperPlaneRightIcon } from "@phosphor-icons/react/dist/csr/PaperPlaneRight";
import { SparkleIcon } from "@phosphor-icons/react/dist/csr/Sparkle";
import { cn } from "@/lib/utils";
import { PDFPageSelector } from "@/components/shared/pdf-page-selector";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useAction, useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { toast } from "sonner";
import { PDFDocument } from "pdf-lib";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckSquareIcon } from "@phosphor-icons/react/dist/csr/CheckSquare";
import { ToggleLeftIcon } from "@phosphor-icons/react/dist/csr/ToggleLeft";
import { AlignLeftIcon } from "@phosphor-icons/react/dist/csr/AlignLeft";
import { CursorIcon } from "@phosphor-icons/react/dist/csr/Cursor";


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

function RouteComponent() {
  const navigate = useNavigate();
  const generateQuestions = useAction(api.ai.questionGenerator.generateQuestions);
  const user = useQuery(api.organizer.profile.getProfile);
  const generateUploadUrl = useMutation(api.organizer.aiQuestions.generateAiQuestionPdfUploadUrl);

  const [selectedPdfFile, setSelectedPdfFile] = useState<{
    file: File;
    pages: number[];
  } | null>(null);
  const [textInput, setTextInput] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>("");
  const [questionCount, setQuestionCount] = useState<string>("10");
  const [questionType, setQuestionType] = useState<string>("multiple-choice");

  const handlePdfImport = (file: File, pages: number[]) => {
    setSelectedPdfFile({ file, pages });
  };

  const handleRemovePdf = () => {
    setSelectedPdfFile(null);
  };

  const handleSubmit = async () => {
    if (!textInput.trim() && !selectedPdfFile) {
      return; // Nothing to submit
    }

    // Check if user is authenticated and has organization
    if (!user || !user._id || !user.selectedOrganizationId) {
      toast.error("Please select an organization first");
      return;
    }

    setIsProcessing(true);

    try {
      let fileUrl: string | undefined;

      // If PDF file selected, extract pages and upload to R2
      if (selectedPdfFile) {
        setProcessingStatus("Processing PDF...");

        try {
          // Step 1: Extract selected pages from PDF
          const arrayBuffer = await selectedPdfFile.file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer);

          // Create a new PDF with only selected pages
          const newPdfDoc = await PDFDocument.create();
          const sortedPages = [...selectedPdfFile.pages].sort((a, b) => a - b);

          for (const pageNum of sortedPages) {
            // PDF pages are 0-indexed internally, but user sees 1-indexed
            const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [pageNum - 1]);
            newPdfDoc.addPage(copiedPage);
          }

          const pdfBytes = await newPdfDoc.save();
          const newPdfBlob = new Blob([pdfBytes], { type: "application/pdf" });

          // Step 2: Get upload URL from Convex
          setProcessingStatus("Uploading PDF...");
          const { url: uploadUrl, key: storageKey } = await generateUploadUrl();

          // Step 3: Upload the new PDF to R2
          const uploadResponse = await fetch(uploadUrl, {
            method: "PUT",
            body: newPdfBlob,
            headers: {
              "Content-Type": "application/pdf",
            },
          });

          if (!uploadResponse.ok) {
            throw new Error("Failed to upload file to R2");
          }

          // Step 4: Construct public URL (key already has ai-questions/ prefix)
          const cdnUrl = "https://assets.evaly.io";
          fileUrl = `${cdnUrl}/${storageKey}`;

          setProcessingStatus("Generating questions...");
        } catch (uploadError) {
          console.error("PDF upload failed:", uploadError);
          toast.error("Failed to upload PDF. Please try again.");
          setIsProcessing(false);
          setProcessingStatus("");
          return;
        }
      } else {
        setProcessingStatus("Generating questions...");
      }

      // Call the AI generation action with auth context
      const result = await generateQuestions({
        prompt: textInput || "Generate questions from the uploaded content",
        fileUrl: fileUrl,
        selectedPages: selectedPdfFile?.pages,
        userId: user._id,
        organizationId: user.selectedOrganizationId,
        maxQuestions: parseInt(questionCount),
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
      setProcessingStatus("");
    }
  };

  // Format page numbers into a readable range string
  const formatPageRange = (pages: number[]): string => {
    if (pages.length === 0) return "No pages selected";
    if (pages.length === 1) return `Page ${pages[0]}`;

    // Sort pages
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

    const rangeStr = ranges.join(", ");
    return `Pages ${rangeStr} (${pages.length} total)`;
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* Header */}
      <div className="space-y-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: "/app/questions/create" })}
          className="-ml-2 h-8 text-sm"
        >
          <ArrowLeftIcon className="size-4 mr-1.5" />
          Back
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <SparkleIcon className="size-5 text-primary" weight="fill" />
            <h1 className="text-xl font-semibold tracking-tight">
              Import with AI
            </h1>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Generate questions from text or PDF files
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-4 space-y-4">
          {/* Selected PDF */}
          {selectedPdfFile && (
            <Item variant="outline" size="sm">
              <ItemMedia variant="icon">
                <FilePdfIcon className="size-5 text-red-500" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-sm">{selectedPdfFile.file.name}</ItemTitle>
                <ItemDescription>
                  {formatPageRange(selectedPdfFile.pages)}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleRemovePdf}
                >
                  <TrashIcon className="size-4" />
                </Button>
              </ItemActions>
            </Item>
          )}

          {/* Text Input */}
          <textarea
            autoFocus
            className="w-full bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none resize-none overflow-y-auto min-h-[100px] max-h-[40vh] text-sm placeholder:text-muted-foreground"
            placeholder={selectedPdfFile ? "Add instructions or context for the AI..." : "Describe what questions you want to generate, or paste content to extract questions from..."}
            rows={4}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              const newHeight = Math.min(
                target.scrollHeight,
                window.innerHeight * 0.4
              );
              target.style.height = newHeight + "px";
            }}
          />
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t bg-muted/30 space-y-3">
          {/* Options row */}
          <div className="flex items-center justify-between gap-3">
            <Select value={questionType} onValueChange={setQuestionType}>
              <SelectTrigger className="w-auto h-8 text-sm gap-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="multiple-choice">
                  <span className="flex items-center gap-2">
                    <CheckSquareIcon className="size-4" />
                    Multiple Choice
                  </span>
                </SelectItem>
                <SelectItem value="yes-or-no">
                  <span className="flex items-center gap-2">
                    <ToggleLeftIcon className="size-4" />
                    Yes or No
                  </span>
                </SelectItem>
                <SelectItem value="text-field">
                  <span className="flex items-center gap-2">
                    <AlignLeftIcon className="size-4" />
                    Text Field
                  </span>
                </SelectItem>
                <SelectItem value="fill-the-blank">
                  <span className="flex items-center gap-2">
                    <CursorIcon className="size-4" />
                    Fill in the Blank
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>

            <Select value={questionCount} onValueChange={setQuestionCount}>
              <SelectTrigger className="w-auto h-8 text-sm gap-1.5">
                <SelectValue placeholder="10" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 questions</SelectItem>
                <SelectItem value="10">10 questions</SelectItem>
                <SelectItem value="15">15 questions</SelectItem>
                <SelectItem value="20">20 questions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Actions row */}
          <div className="flex items-center justify-between gap-2">
            <DialogImportFile onImport={handlePdfImport} existingPdf={selectedPdfFile} />

            <Button
              onClick={handleSubmit}
              disabled={isProcessing || (!textInput.trim() && !selectedPdfFile)}
            >
              {isProcessing ? (
                <>
                  <SpinnerGapIcon className="size-4 animate-spin" />
                  {processingStatus || "Processing..."}
                </>
              ) : (
                <>
                  <PaperPlaneRightIcon className="size-4" weight="fill" />
                  Generate
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="rounded-xl border bg-muted/30 p-4">
        <p className="text-sm font-medium mb-2">Tips for better results</p>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>• Be specific about the topic and difficulty level</li>
          <li>• Upload a PDF to extract questions from existing content</li>
          <li>• Specify the question format you prefer</li>
        </ul>
      </div>
    </div>
  );
}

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

  // If user opens dialog with existing PDF, pre-populate it
  useEffect(() => {
    if (isOpen && existingPdf) {
      setSelectedFile(existingPdf.file);
      setSelectedPages(existingPdf.pages);
      setShowPdfPageSelector(true);
    }
  }, [isOpen, existingPdf]);

  // Only support PDF for now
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
    // Max file size: 20MB
    const MAX_SIZE = 20 * 1024 * 1024;

    if (file.size > MAX_SIZE) {
      setFileError("File size must be less than 20MB");
      return false;
    }

    // Only accept PDF files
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
      // Show PDF page selector if it's a PDF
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

    // Only set dragging to false if we're leaving the drop zone entirely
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
        // Call the parent's onImport callback with the file and selected pages
        onImport(selectedFile, selectedPages);

        // Close the dialog and reset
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
      if (!open) {
        resetDialog();
      }
    }}>
      <DialogTrigger asChild>
        <Button variant={"secondary-outline"} size={"sm"}>
          <FilePdfIcon />
          {existingPdf ? "Change selected PDF" : "Import PDF"}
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
            // PDF Page Selector View
            (<>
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
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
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
            </>)
          ) : (
            // File Upload View
            (<>
              <div
                className={cn(
                  "relative border-2 border-dashed rounded-lg transition-all duration-200",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 bg-secondary/50",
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
                  // File Selected View (non-PDF)
                  (<div className="p-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {getFileIcon(selectedFile)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {selectedFile.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => {
                          setSelectedFile(null);
                          setFileError("");
                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                      >
                        <TrashIcon className="size-4" />
                      </Button>
                    </div>
                  </div>)
                ) : (
                  // Upload Prompt View
                  (<div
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
                  </div>)
                )}
              </div>
              {/* Error Message */}
              {fileError && (
                <div className="rounded-lg bg-destructive/10 p-3">
                  <p className="text-sm text-destructive">{fileError}</p>
                </div>
              )}
            </>)
          )}
        </div>

        <DialogFooter>
          <Button onClick={resetDialog} variant={"secondary"}>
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
  )
}
