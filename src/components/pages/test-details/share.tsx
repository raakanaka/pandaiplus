import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { useState, useRef } from "react";
import { useParams } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";

export default function SharePage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const qrCodeRef = useRef<HTMLDivElement>(null);

  // State for UI controls
  const [copiedLink, setCopiedLink] = useState(false);
  // const [copiedEmbed, setCopiedEmbed] = useState(false);

  // Get base URL from environment or window location
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://evaly.io";

  // Generate test link
  const testLink = `${baseUrl}/s/${testId}`;
  // const embedCode = `<iframe src="${baseUrl}/embed/${testId}" width="100%" height="600" frameborder="0"></iframe>`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(testLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // const handleCopyEmbed = () => {
  //   navigator.clipboard.writeText(embedCode);
  //   setCopiedEmbed(true);
  //   setTimeout(() => setCopiedEmbed(false), 2000);
  // };

  const handleDownloadQR = (format: "png" | "svg") => {
    const svg = qrCodeRef.current?.querySelector("svg");
    if (!svg) return;

    if (format === "svg") {
      // DownloadIcon as SVG
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8",
      });
      const svgUrl = URL.createObjectURL(svgBlob);
      const downloadLink = document.createElement("a");
      downloadLink.href = svgUrl;
      downloadLink.download = `test-qr-code.svg`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(svgUrl);
    } else {
      // DownloadIcon as PNG
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const svgData = new XMLSerializer().serializeToString(svg);
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const downloadLink = document.createElement("a");
            downloadLink.href = url;
            downloadLink.download = `test-qr-code.png`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            URL.revokeObjectURL(url);
          }
        });
      };

      img.src = "data:image/svg+xml;base64," + btoa(svgData);
    }
  };

  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(testId);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Test Code */}
      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <h3 className="text-sm font-medium">Test Code</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Participants can enter this code at evaly.io/t to join
          </p>
        </div>
        <div className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 px-4 py-3 rounded-lg bg-muted/50 border border-border/50">
              <span className="font-mono text-lg tracking-widest font-medium select-all">
                {testId}
              </span>
            </div>
            <Button
              size="icon"
              onClick={handleCopyCode}
              variant="outline"
              className="rounded-lg shrink-0 h-12 w-12"
            >
              {copiedCode ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Share Options */}
      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <h3 className="text-sm font-medium">Direct Link</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Share the direct link or QR code with participants
          </p>
        </div>
        <div className="p-4">
          <div className="flex gap-6 items-start">
            {/* QR Code - Left Side */}
            <div className="space-y-3 shrink-0">
              <div className="flex items-center justify-center p-3 rounded-xl bg-muted/30 border border-border/50">
                <div
                  ref={qrCodeRef}
                  className="p-2 bg-white rounded-lg shadow-sm"
                >
                  <QRCodeSVG value={testLink} size={120} level="H" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8 rounded-lg"
                  onClick={() => handleDownloadQR("png")}
                >
                  <DownloadIcon className="size-3" />
                  PNG
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8 rounded-lg"
                  onClick={() => handleDownloadQR("svg")}
                >
                  <DownloadIcon className="size-3" />
                  SVG
                </Button>
              </div>
            </div>

            {/* Test Link - Right Side */}
            <div className="flex-1 space-y-3">
              <div>
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  Test Link
                </h4>
                <div className="flex gap-2 flex-row items-center">
                  <Input
                    type="text"
                    value={testLink}
                    readOnly
                    className="max-w-md font-mono text-sm"
                  />
                  <Button
                    size="icon"
                    onClick={handleCopyLink}
                    variant="outline"
                    className="rounded-lg shrink-0"
                  >
                    {copiedLink ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-lg shrink-0"
                    onClick={() => window.open(testLink, "_blank")}
                  >
                    <ArrowSquareOutIcon className="size-4" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Share this link directly or let participants scan the QR code to access your test.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
