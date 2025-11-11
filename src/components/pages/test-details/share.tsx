import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  const baseUrl = typeof window !== "undefined"
    ? window.location.origin
    : "https://evaly.app";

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
      const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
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

  return (
    <div className="space-y-4">
      {/* Share Options */}
      <Card>
        <CardHeader>
          <CardTitle>Share Options</CardTitle>
          <CardDescription>
            Share your test link with participants
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-start">
            {/* QR Code - Left Side */}
            <div className="space-y-2 shrink-0">
              <div className="flex items-center justify-center p-2 border-2 border-dashed rounded-lg bg-muted/30">
                <div
                  ref={qrCodeRef}
                  className="p-1.5 bg-white border rounded-lg"
                >
                  <QRCodeSVG
                    value={testLink}
                    size={120}
                    level="H"
                  />
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8"
                  onClick={() => handleDownloadQR("png")}
                >
                  <DownloadIcon className="size-3" />
                  PNG
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 h-8"
                  onClick={() => handleDownloadQR("svg")}
                >
                  <DownloadIcon className="size-3" />
                  SVG
                </Button>
              </div>
            </div>

            {/* Test Link - Right Side */}
            <div className="flex-1 space-y-3 min-w-0 max-w-md">
              {/* Test Link */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-medium text-muted-foreground">Test Link</h3>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={testLink}
                    readOnly
                    className="font-mono text-xs h-9"
                  />
                  <Button
                    onClick={handleCopyLink}
                    variant="outline"
                    size="icon"
                  >
                    {copiedLink ? <CheckIcon className="size-3" /> : <CopyIcon className="size-3" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => window.open(testLink, "_blank")}
                  >
                    <ArrowSquareOutIcon className="size-3" />
                  </Button>
                </div>
              </div>

              {/* Embed Code - Commented out until embed route is implemented */}
              {/* <div className="space-y-1.5">
                <h3 className="text-xs font-medium text-muted-foreground">Embed Code</h3>
                <div className="relative">
                  <pre className="p-2 bg-muted rounded-lg overflow-x-auto text-[10px] font-mono leading-tight">
                    {embedCode}
                  </pre>
                  <Button
                    onClick={handleCopyEmbed}
                    variant="outline"
                    size="sm"
                    className="absolute top-1 right-1 h-6 w-6 p-0"
                  >
                    {copiedEmbed ? <CheckIcon className="size-3" /> : <CopyIcon className="size-3" />}
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="text"
                    placeholder="Width"
                    defaultValue="100%"
                    className="text-xs h-7"
                  />
                  <Input
                    type="text"
                    placeholder="Height"
                    defaultValue="600px"
                    className="text-xs h-7"
                  />
                </div>
              </div> */}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Share Stats */}
      <Card className="bg-muted/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-0.5">
              <p className="text-2xl font-semibold">0</p>
              <p className="text-xs text-muted-foreground">Link Clicks</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-2xl font-semibold">0</p>
              <p className="text-xs text-muted-foreground">QR Scans</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-2xl font-semibold">0</p>
              <p className="text-xs text-muted-foreground">Embeds</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
