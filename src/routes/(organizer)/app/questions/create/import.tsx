import LayoutTransition from "@/components/layout/layout-transition";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { motion } from "motion/react";
import { Label } from "@/components/ui/label";
import { ArrowUpIcon } from "@phosphor-icons/react/dist/csr/ArrowUp";
import TextType from "@/components/TextType";
import { FilePdfIcon } from "@phosphor-icons/react/dist/csr/FilePdf";
import { BrowserIcon } from "@phosphor-icons/react/dist/csr/Browser";
import { AlertDialog, AlertDialogTitle, AlertDialogHeader, AlertDialogContent, AlertDialogTrigger, AlertDialogCancel, AlertDialogAction, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { useState, useRef } from "react";
import type { DragEvent, ChangeEvent } from "react";
import { UploadIcon } from "@phosphor-icons/react/dist/csr/Upload";
import { FileIcon } from "@phosphor-icons/react/dist/csr/File";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { FileDocIcon } from "@phosphor-icons/react/dist/csr/FileDoc";
import { FileXlsIcon } from "@phosphor-icons/react/dist/csr/FileXls";
import { FileTextIcon } from "@phosphor-icons/react/dist/csr/FileText";
import { cn } from "@/lib/utils";
import { PDFPageSelector } from "@/components/shared/pdf-page-selector";
import { PDFDocument } from "pdf-lib";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";


export const Route = createFileRoute("/(organizer)/app/questions/create/import")({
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
 
  return (
    <div className="relative">
      <Button variant={"secondary"} onClick={() => navigate({ to: "/app/questions/create" })}>
        <ArrowLeftIcon  />
        Back
      </Button>
      <motion.div
        initial={{ opacity: 0.05, scale: 0.9, filter: "blur(30px)" }}
        animate={{ opacity: 0.1, scale: 1, filter: "blur(100px)" }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ duration: 1 }}
        className="absolute left-1/2 w-2/3 -translate-x-1/2 top-[30vh] h-[400px] rounded-[100%] bg-indigo-500 dark:bg-indigo-600 opacity-10 blur-[90px] pointer-events-none -translate-y-1/2"
      ></motion.div>

      <div className="mt-[15vh] mx-auto max-w-xl">
        <TextType
          text={"Import & Generate Questions"}
          typingSpeed={75}
          loop={false}
          pauseDuration={1500}
          showCursor={true}
          cursorCharacter="|"
          className="text-3xl font-medium px-3"
        />
        <h2 className="px-3 mb-6 text-lg text-muted-foreground">
          Import questions from text, files, or URLs using AI
        </h2>
        <div className="space-y-2 p-2.5 bg-indigo-900/10 dark:bg-indigo-100/5 rounded-3xl backdrop-blur-md">
          <p className="px-2 text-sm text-indigo-950/70 dark:text-indigo-100/70 select-none">
            <p>AI is generating questions...</p>
          </p>
          <div className="p-4 flex flex-col bg-background rounded-2xl shadow-2xl shadow-indigo-900/20 dark:shadow-indigo-300/10">
            <Label className="mt-2">Type your questions here</Label>
            <textarea
              autoFocus
              className="mt-2 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none resize-none overflow-y-scroll min-h-[100px] max-h-[40vh] placeholder:font-medium"
              placeholder="Type or paste your questions here..."
              rows={1}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                const newHeight = Math.min(
                  target.scrollHeight,
                  window.innerHeight * 0.5
                );
                target.style.height = newHeight + "px";
              }}
            />

            <div className="mt-4 flex flex-row justify-between items-center">
              <div className="flex flex-row items-center gap-2">
                <DialogImportFile />
                <Button variant={"secondary-outline"} size={"sm"}>
                  <BrowserIcon />
                  Import from URL
                </Button>
              </div>
              <div className="flex flex-row justify-end">
                <Button size={"icon-sm"}>
                  <ArrowUpIcon weight="bold" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const DialogImportFile = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [showPdfPageSelector, setShowPdfPageSelector] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Supported file types
  const SUPPORTED_FORMATS = {
    'application/pdf': { icon: FilePdfIcon, color: 'text-red-500' },
    'application/vnd.ms-excel': { icon: FileXlsIcon, color: 'text-green-500' },
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': { icon: FileXlsIcon, color: 'text-green-500' },
    'application/msword': { icon: FileDocIcon, color: 'text-blue-500' },
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { icon: FileDocIcon, color: 'text-blue-500' },
    'text/plain': { icon: FileTextIcon, color: 'text-gray-500' },
    'text/csv': { icon: FileTextIcon, color: 'text-gray-500' }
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
    // Max file size: 10MB
    const MAX_SIZE = 10 * 1024 * 1024;

    if (file.size > MAX_SIZE) {
      setFileError("File size must be less than 10MB");
      return false;
    }

    const supportedTypes = Object.keys(SUPPORTED_FORMATS);
    if (!supportedTypes.includes(file.type) && !file.name.match(/\.(txt|pdf|doc|docx|xls|xlsx|csv)$/i)) {
      setFileError("Unsupported file format. Please upload PDF, Word, Excel, CSV, or text files.");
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
    if (selectedFile) {
      try {
        let fileToProcess = selectedFile;

        // If it's a PDF and pages are selected, extract those pages
        if (isPDF(selectedFile) && selectedPages.length > 0) {
          const arrayBuffer = await selectedFile.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer);

          // Create new PDF with selected pages
          const newPdfDoc = await PDFDocument.create();

          // Sort selected pages to maintain order
          const sortedPages = [...selectedPages].sort((a, b) => a - b);

          for (const pageNum of sortedPages) {
            // PDF pages are 0-indexed in pdf-lib
            const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [pageNum - 1]);
            newPdfDoc.addPage(copiedPage);
          }

          // Save the new PDF
          const pdfBytes = await newPdfDoc.save();
          const blob = new Blob([pdfBytes], { type: 'application/pdf' });
          fileToProcess = new File([blob], `${selectedFile.name}-pages-${selectedPages.join(',')}.pdf`, {
            type: 'application/pdf'
          });
        }

        // TODO: Implement actual file processing/upload logic here
        console.log("Importing file:", fileToProcess);
        console.log("Selected pages:", selectedPages);

        // For now, just close the dialog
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
          Import from File
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-screen-md flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {showPdfPageSelector ? "Select PDF Pages" : "Import your File"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-y-auto">
          {showPdfPageSelector && selectedFile ? (
            // PDF Page Selector View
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
            </>
          ) : (
            // File Upload View
            <>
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
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
                  onChange={handleFileInputChange}
                />

                {selectedFile && !showPdfPageSelector ? (
                  // File Selected View (non-PDF)
                  <div className="p-6 space-y-4">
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
                  </div>
                ) : (
                  // Upload Prompt View
                  <div
                    className="p-8 text-center cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="flex justify-center mb-4">
                      <div className={cn(
                        "rounded-full p-3 transition-colors",
                        isDragging ? "bg-primary/10" : "bg-secondary"
                      )}>
                        <UploadIcon className={cn(
                          "size-6 transition-colors",
                          isDragging ? "text-primary" : "text-muted-foreground"
                        )} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">
                        {isDragging ? "Drop your file here" : "Drag and drop your file here"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        or <span className="text-primary font-medium">click to browse</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Supports PDF, Word, Excel, CSV, and text files (max 10MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Error Message */}
              {fileError && (
                <div className="rounded-lg bg-destructive/10 p-3">
                  <p className="text-sm text-destructive">{fileError}</p>
                </div>
              )}
            </>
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
  );
}
