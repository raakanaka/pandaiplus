import { useState, useEffect } from "react";
import type { FC } from "react";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SpinnerIcon } from "@phosphor-icons/react/dist/csr/Spinner";
import { MagnifyingGlassPlusIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlassPlus";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Configure PDF.js worker
// Use local worker file for better reliability
if (typeof window !== 'undefined') {
  // First try to use local worker, fallback to CDN if that fails
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

interface PDFPageSelectorProps {
  file: File;
  onPagesSelected: (pages: number[]) => void;
  selectedPages: number[];
}

interface PagePreview {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export const PDFPageSelector: FC<PDFPageSelectorProps> = ({
  file,
  onPagesSelected,
  selectedPages: initialSelectedPages,
}) => {
  const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null);
  const [pagePreviews, setPagePreviews] = useState<PagePreview[]>([]);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set(initialSelectedPages));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [totalPages, setTotalPages] = useState(0);
  const [pageRangeInput, setPageRangeInput] = useState<string>("");
  const [zoomPageNumber, setZoomPageNumber] = useState<number | null>(null);
  const [zoomPagePreview, setZoomPagePreview] = useState<string>("");

  // Maximum pages allowed for selection
  const MAX_PAGES = 20;

  useEffect(() => {
    loadPDF();
    return () => {
      // Cleanup
      if (pdfDocument) {
        pdfDocument.destroy();
      }
    };
  }, [file]);

  const loadPDF = async () => {
    try {
      setLoading(true);
      setError("");

      const arrayBuffer = await file.arrayBuffer();

      // Create loading task with error handling
      const loadingTask = pdfjs.getDocument({
        data: arrayBuffer,
        // Disable worker if it fails to load
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: true
      });

      const pdf = await loadingTask.promise;

      setPdfDocument(pdf);
      setTotalPages(pdf.numPages);

      // Generate previews for all pages
      const previews: PagePreview[] = [];

      for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 100); pageNum++) { // Limit to 100 pages for performance
        const page = await pdf.getPage(pageNum);
        const preview = await renderPageThumbnail(page, pageNum);
        previews.push(preview);
      }

      setPagePreviews(previews);

      // Don't select any pages by default - user needs to choose
      // This encourages selective page import for better AI processing
    } catch (err) {
      console.error("Error loading PDF:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error";

      // Provide more specific error messages
      if (errorMessage.includes("worker")) {
        setError("PDF processing error. Please refresh the page and try again.");
      } else if (errorMessage.includes("Invalid")) {
        setError("Invalid PDF file. Please ensure the file is not corrupted.");
      } else {
        setError("Failed to load PDF. Please try another file.");
      }
    } finally {
      setLoading(false);
    }
  };

  const renderPageThumbnail = async (page: PDFPageProxy, pageNumber: number): Promise<PagePreview> => {
    const viewport = page.getViewport({ scale: 0.3 }); // Small scale for thumbnails

    // Create a canvas element
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not get canvas context");
    }

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
      canvas: canvas,
    };

    await page.render(renderContext).promise;

    // Convert canvas to data URL
    const dataUrl = canvas.toDataURL("image/png");

    return {
      pageNumber,
      dataUrl,
      width: viewport.width,
      height: viewport.height,
    };
  };

  const togglePage = (pageNumber: number) => {
    const newSelectedPages = new Set(selectedPages);

    if (newSelectedPages.has(pageNumber)) {
      newSelectedPages.delete(pageNumber);
    } else {
      // Check if we've reached the limit
      if (newSelectedPages.size >= MAX_PAGES) {
        return; // Don't add more pages
      }
      newSelectedPages.add(pageNumber);
    }

    setSelectedPages(newSelectedPages);
    onPagesSelected(Array.from(newSelectedPages).sort((a, b) => a - b));
  };

  const deselectAll = () => {
    setSelectedPages(new Set());
    onPagesSelected([]);
  };

  const handleZoomPage = async (pageNumber: number) => {
    if (!pdfDocument) return;

    try {
      const page = await pdfDocument.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1.5 }); // Larger scale for zoom view

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) return;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
        canvas: canvas,
      };

      await page.render(renderContext).promise;
      const dataUrl = canvas.toDataURL("image/png");

      setZoomPagePreview(dataUrl);
      setZoomPageNumber(pageNumber);
    } catch (err) {
      console.error("Error generating zoom preview:", err);
    }
  };

  const navigateToPage = async (direction: 'prev' | 'next') => {
    if (!zoomPageNumber || !pdfDocument) return;

    const newPageNumber = direction === 'prev'
      ? Math.max(1, zoomPageNumber - 1)
      : Math.min(totalPages, zoomPageNumber + 1);

    if (newPageNumber !== zoomPageNumber) {
      await handleZoomPage(newPageNumber);
    }
  };

  // Add keyboard navigation for zoom dialog
  useEffect(() => {
    if (zoomPageNumber === null) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        navigateToPage('prev');
      } else if (e.key === 'ArrowRight') {
        navigateToPage('next');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [zoomPageNumber, pdfDocument]);

  const handlePageRangeBlur = () => {
    if (!pageRangeInput.trim()) return;

    // Parse the input - supports formats like "1-10" or "1-10,15,20-25"
    const ranges = pageRangeInput.split(',').map(s => s.trim());
    const newSelectedPages = new Set<number>();

    for (const range of ranges) {
      // Stop if we've reached the limit
      if (newSelectedPages.size >= MAX_PAGES) break;

      if (range.includes('-')) {
        const [start, end] = range.split('-').map(n => parseInt(n.trim()));
        if (!isNaN(start) && !isNaN(end) && start >= 1 && end <= totalPages && start <= end) {
          for (let i = start; i <= end; i++) {
            if (newSelectedPages.size >= MAX_PAGES) break;
            newSelectedPages.add(i);
          }
        }
      } else {
        const pageNum = parseInt(range);
        if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
          if (newSelectedPages.size < MAX_PAGES) {
            newSelectedPages.add(pageNum);
          }
        }
      }
    }

    if (newSelectedPages.size > 0) {
      setSelectedPages(newSelectedPages);
      onPagesSelected(Array.from(newSelectedPages).sort((a, b) => a - b));
    }

    // Clear input after applying
    setPageRangeInput("");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <SpinnerIcon className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading PDF pages...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-destructive/10 p-4">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium">
            Select pages to import (max {MAX_PAGES} pages)
          </p>
          <p className="text-xs text-muted-foreground">
            {selectedPages.size} of {MAX_PAGES} pages selected
            {selectedPages.size === MAX_PAGES && (
              <span className="text-amber-600 dark:text-amber-500 ml-1">(limit reached)</span>
            )}
          </p>
        </div>

        <div className="flex gap-2 items-center">
          <Input
            type="text"
            placeholder="e.g. 1-10, 15, 20-25"
            value={pageRangeInput}
            onChange={(e) => setPageRangeInput(e.target.value)}
            onBlur={handlePageRangeBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handlePageRangeBlur();
              }
            }}
            className="w-40 h-8 text-sm"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={deselectAll}
            disabled={selectedPages.size === 0}
          >
            Clear Selection
          </Button>
        </div>
      </div>

      {/* Page Grid */}
      <ScrollArea className="h-[400px] rounded-lg border">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 p-4">
          {pagePreviews.map((preview) => (
            <div
              key={preview.pageNumber}
              className={cn(
                "relative group rounded-lg border-2 transition-all",
                selectedPages.has(preview.pageNumber)
                  ? "border-primary bg-primary/5 cursor-pointer"
                  : selectedPages.size >= MAX_PAGES
                  ? "border-transparent opacity-50 cursor-not-allowed"
                  : "border-transparent hover:border-muted-foreground/25 cursor-pointer"
              )}
              onClick={() => togglePage(preview.pageNumber)}
            >
              {/* Checkbox */}
              <div className="absolute top-2 left-2 z-10">
                <Checkbox
                  checked={selectedPages.has(preview.pageNumber)}
                  onCheckedChange={() => togglePage(preview.pageNumber)}
                  disabled={!selectedPages.has(preview.pageNumber) && selectedPages.size >= MAX_PAGES}
                  className="bg-background/80 backdrop-blur-sm"
                />
              </div>

              {/* Zoom Button */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute rounded-md top-2 right-2 z-10 h-7 w-7 bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  handleZoomPage(preview.pageNumber);
                }}
              >
                <MagnifyingGlassPlusIcon className="h-4 w-4" />
              </Button>

              {/* Page Preview */}
              <div className="relative aspect-[3/4] bg-muted rounded-lg overflow-hidden">
                <img
                  src={preview.dataUrl}
                  alt={`Page ${preview.pageNumber}`}
                  className="w-full h-full object-contain"
                />

                {/* Page Number */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 to-transparent p-2">
                  <p className="text-xs font-medium text-center">
                    Page {preview.pageNumber}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Show message if there are more pages than displayed */}
          {totalPages > 100 && (
            <div className="col-span-full text-center py-4">
              <p className="text-sm text-muted-foreground">
                Showing first 100 pages. Total: {totalPages} pages
              </p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Instructions */}
      <div className="rounded-lg bg-muted/50 p-3">
        <p className="text-xs text-muted-foreground">
          <strong>Tip:</strong> Select up to {MAX_PAGES} pages containing questions. This limit ensures optimal AI processing and better question extraction quality.
        </p>
      </div>

      {/* Zoom Dialog */}
      <Dialog open={zoomPageNumber !== null} onOpenChange={(open) => {
        if (!open) {
          setZoomPageNumber(null);
          setZoomPagePreview("");
        }
      }}>
        <DialogContent className="max-w-4xl min-h-[95vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span>Page {zoomPageNumber} of {totalPages > 100 ? "100+" : totalPages}</span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => navigateToPage('prev')}
                    disabled={!zoomPageNumber || zoomPageNumber <= 1}
                  >
                    <CaretLeftIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => navigateToPage('next')}
                    disabled={!zoomPageNumber || zoomPageNumber >= totalPages}
                  >
                    <CaretRightIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={zoomPageNumber ? selectedPages.has(zoomPageNumber) : false}
                  onCheckedChange={() => zoomPageNumber && togglePage(zoomPageNumber)}
                  disabled={zoomPageNumber ? (!selectedPages.has(zoomPageNumber) && selectedPages.size >= MAX_PAGES) : true}
                />
                <span className="text-sm font-normal">
                  {zoomPageNumber && selectedPages.has(zoomPageNumber) ? "Selected" : "Select this page"}
                </span>
              </div>
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[calc(85vh)] rounded-xl">
            <div className="">
              {zoomPagePreview && (
                <img
                  src={zoomPagePreview}
                  alt={`Page ${zoomPageNumber} full preview`}
                  className="w-full h-auto roundemd"
                />
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};