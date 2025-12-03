import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/csr/ArrowSquareOut";
import { LinkIcon } from "@phosphor-icons/react/dist/csr/Link";
import { useState, useRef } from "react";
import { useParams } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { useQuery } from "convex-helpers/react/cache";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { AccessTypeSection } from "./access/section-access-type";
import { PasswordSection } from "./access/section-password";
import { WhitelistSection } from "./access/section-whitelist";
import { RestrictionsSection } from "./access/section-restrictions";
import { Skeleton } from "@/components/ui/skeleton";

export default function ShareAccessPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const qrCodeRef = useRef<HTMLDivElement>(null);

  // Fetch test and access settings
  const test = useQuery(api.organizer.test.getTestById, {
    testId: testId as Id<"test">,
  });
  const accessSettings = useQuery(api.organizer.testAccess.getAccessSettings, {
    testId: testId as Id<"test">,
  });

  // State for UI controls
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Get base URL from environment or window location
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://evaly.io";

  // Generate test link
  const testLink = `${baseUrl}/s/${testId}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(testLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(testId);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadQR = (format: "png" | "svg") => {
    const svg = qrCodeRef.current?.querySelector("svg");
    if (!svg) return;

    if (format === "svg") {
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

  // Loading state
  if (!test || !accessSettings) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  const isPublic = accessSettings.access === "public";
  const isPrivate = accessSettings.access === "private";

  return (
    <div className="space-y-6">
      {/* Share Section */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <LinkIcon className="size-4 text-primary" weight="fill" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Share Test</h3>
              <p className="text-xs text-muted-foreground">
                Share the link or QR code with participants
              </p>
            </div>
          </div>
        </div>
        <div className="p-4 space-y-4">
          {/* Direct Link & QR Code */}
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
            {/* QR Code */}
            <div className="space-y-3 shrink-0">
              <div className="flex items-center justify-center p-3 rounded-xl bg-muted/30 border">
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

            {/* Test Link */}
            <div className="flex-1 space-y-3 w-full sm:w-auto">
              <div>
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  Direct Link
                </h4>
                <div className="flex gap-2 flex-row items-center">
                  <Input
                    type="text"
                    value={testLink}
                    readOnly
                    className="flex-1 sm:max-w-md font-mono text-sm"
                  />
                  <Button
                    size="icon"
                    onClick={handleCopyLink}
                    variant="outline"
                    className="rounded-lg shrink-0"
                  >
                    {copiedLink ? (
                      <CheckIcon className="size-4" />
                    ) : (
                      <CopyIcon className="size-4" />
                    )}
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
                Share this link directly or let participants scan the QR code to
                access your test.
              </p>

              {/* Test Code */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border/50">
                  <span className="text-xs text-muted-foreground">Code</span>
                  <span className="text-xs text-muted-foreground/50">•</span>
                  <code className="font-mono text-sm font-medium text-foreground tracking-tight">
                    {testId}
                  </code>
                  <Button
                    size="icon-xs"
                    onClick={handleCopyCode}
                    variant="ghost"
                    className="ml-1 -mr-1"
                  >
                    {copiedCode ? (
                      <CheckIcon className="size-3 text-emerald-500" />
                    ) : (
                      <CopyIcon className="size-3" />
                    )}
                  </Button>
                </div>
                <span className="text-xs text-muted-foreground">
                  evaly.io/t
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Access Control Section */}
      <AccessTypeSection testId={testId} initialValue={accessSettings.access}>
        <WhitelistSection testId={testId} visible={isPrivate} />
        <RestrictionsSection
          testId={testId}
          initialDomains={accessSettings.allowedEmailDomains}
          initialIPs={accessSettings.allowedIpAddresses}
          visible={isPublic}
        />
      </AccessTypeSection>

      {/* Password Protection */}
      <PasswordSection
        testId={testId}
        initialPassword={accessSettings.password}
      />
    </div>
  );
}
