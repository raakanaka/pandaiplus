import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Link2,
  QrCode,
  Code2,
  Copy,
  Check,
  Download,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";

export default function SharePage() {
  // State for UI controls (placeholder, no backend yet)
  const [isPublic, setIsPublic] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [enableQR, setEnableQR] = useState(false);
  const [enableEmbed, setEnableEmbed] = useState(false);

  // Mock data
  const testLink = "https://evaly.app/t/abc123def456";
  const embedCode = `<iframe src="https://evaly.app/embed/abc123def456" width="100%" height="600" frameborder="0"></iframe>`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(testLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-medium tracking-tight">Share Test</h2>
        <p className="text-muted-foreground mt-1">
          Distribute your test to participants
        </p>
      </div>

      {/* Public Link */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Link2 className="size-5" />
            <CardTitle>Public Link</CardTitle>
          </div>
          <CardDescription>
            Generate a shareable link for your test
          </CardDescription>
        </CardHeader>
        {isPublic && (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="test-link">Test URL</Label>
              <div className="flex gap-2">
                <Input
                  id="test-link"
                  type="text"
                  value={testLink}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  onClick={handleCopyLink}
                  variant="outline"
                  className="shrink-0"
                >
                  {copiedLink ? (
                    <>
                      <Check className="size-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Anyone with this link can access and take the test
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1">
                <ExternalLink className="size-4" />
                Open Link
              </Button>
            </div>
          </CardContent>
        )}
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <div className="flex-1">
              <Label htmlFor="enable-public-link">Make test public</Label>
              <p className="text-xs text-muted-foreground mt-1">
                {isPublic
                  ? "Test is publicly accessible"
                  : "Test is private, only accessible via invitations"}
              </p>
            </div>
            <Switch
              id="enable-public-link"
              checked={isPublic}
              onCheckedChange={setIsPublic}
            />
          </div>
        </CardFooter>
      </Card>

      {/* QR Code */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <QrCode className="size-5" />
            <CardTitle>QR Code</CardTitle>
          </div>
          <CardDescription>
            Generate a QR code for easy in-person distribution
          </CardDescription>
        </CardHeader>
        {enableQR && (
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
              <div className="size-48 bg-background border rounded-lg flex items-center justify-center">
                {/* Placeholder QR code */}
                <div className="grid grid-cols-8 gap-1 p-4">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div
                      key={i}
                      className={`size-2 ${
                        Math.random() > 0.5 ? "bg-foreground" : "bg-background"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Scan to access test
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1">
                <Download className="size-4" />
                Download PNG
              </Button>
              <Button variant="outline" className="flex-1">
                <Download className="size-4" />
                Download SVG
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              Print or display this QR code for participants to scan with their
              mobile devices
            </p>
          </CardContent>
        )}
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Label htmlFor="enable-qr" className="flex-1">
              Enable QR code generation
            </Label>
            <Switch
              id="enable-qr"
              checked={enableQR}
              onCheckedChange={setEnableQR}
            />
          </div>
        </CardFooter>
      </Card>

      {/* Embed Code */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Code2 className="size-5" />
            <CardTitle>Embed Code</CardTitle>
          </div>
          <CardDescription>
            Embed this test directly on your website or LMS
          </CardDescription>
        </CardHeader>
        {enableEmbed && (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="embed-code">HTML Embed Code</Label>
              <div className="relative">
                <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-xs font-mono">
                  {embedCode}
                </pre>
                <Button
                  onClick={handleCopyEmbed}
                  variant="outline"
                  size="sm"
                  className="absolute top-2 right-2"
                >
                  {copiedEmbed ? (
                    <>
                      <Check className="size-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Copy and paste this code into your website's HTML to embed the
                test
              </p>
            </div>

            <div className="space-y-2">
              <Label>Embed Settings</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="embed-width" className="text-xs">
                    Width
                  </Label>
                  <Input
                    id="embed-width"
                    type="text"
                    defaultValue="100%"
                    className="text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="embed-height" className="text-xs">
                    Height
                  </Label>
                  <Input
                    id="embed-height"
                    type="text"
                    defaultValue="600px"
                    className="text-sm"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        )}
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Label htmlFor="enable-embed" className="flex-1">
              Allow test embedding
            </Label>
            <Switch
              id="enable-embed"
              checked={enableEmbed}
              onCheckedChange={setEnableEmbed}
            />
          </div>
        </CardFooter>
      </Card>

      {/* Share Stats */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base">Share Statistics</CardTitle>
          <CardDescription>Track how your test is being accessed</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-2xl font-semibold">0</p>
              <p className="text-xs text-muted-foreground">Link Clicks</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-semibold">0</p>
              <p className="text-xs text-muted-foreground">QR Scans</p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-semibold">0</p>
              <p className="text-xs text-muted-foreground">Embeds</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
