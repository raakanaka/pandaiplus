import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { Copy, Check, QrCode, Facebook, Twitter, Linkedin } from "lucide-react";
import { useState } from "react";

export default function SharePage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { share } = useTestV2(testId);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  const copyToClipboard = (text: string, type: "link" | "embed") => {
    navigator.clipboard.writeText(text);
    if (type === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      setCopiedEmbed(true);
      setTimeout(() => setCopiedEmbed(false), 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Share Link */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-medium">Share Link</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Share this link with participants to access your test
          </p>
        </div>

        <div className="border rounded-lg p-6 space-y-4">
          {/* Link */}
          <div className="space-y-2">
            <Label htmlFor="shareLink">Test Link</Label>
            <div className="flex gap-2">
              <Input
                id="shareLink"
                value={share.shareLink}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                variant="outline"
                onClick={() => copyToClipboard(share.shareLink, "link")}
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
          </div>

          {/* QR Code */}
          <div className="space-y-2">
            <Label>QR Code</Label>
            <div className="border rounded-lg p-8 flex flex-col items-center justify-center bg-accent/20">
              <div className="size-48 bg-white border-2 rounded-lg flex items-center justify-center mb-4">
                <QrCode className="size-32 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                Scan to access test
              </p>
              <Button variant="outline" size="sm">
                Download QR Code
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Social Share */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-medium">Social Media</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Share your test on social media platforms
          </p>
        </div>

        <div className="border rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="justify-start"
              disabled={!share.socialShare.twitter}
            >
              <Twitter className="size-4 mr-2" />
              Share on Twitter
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              disabled={!share.socialShare.facebook}
            >
              <Facebook className="size-4 mr-2" />
              Share on Facebook
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              disabled={!share.socialShare.linkedin}
            >
              <Linkedin className="size-4 mr-2" />
              Share on LinkedIn
            </Button>
          </div>

          {/* Enable/Disable Social Share */}
          <div className="pt-4 border-t space-y-3">
            <p className="text-sm font-medium">Enable Social Sharing</p>
            <div className="flex items-center justify-between">
              <Label htmlFor="twitter">Twitter</Label>
              <Switch id="twitter" checked={share.socialShare.twitter} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="facebook">Facebook</Label>
              <Switch id="facebook" checked={share.socialShare.facebook} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="linkedin">LinkedIn</Label>
              <Switch id="linkedin" checked={share.socialShare.linkedin} />
            </div>
          </div>
        </div>
      </div>

      {/* Embed Code */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-medium">Embed Test</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Embed this test on your website
          </p>
        </div>

        <div className="border rounded-lg p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="embedCode">Embed Code</Label>
            <Textarea
              id="embedCode"
              value={share.embedCode}
              readOnly
              rows={4}
              className="font-mono text-xs"
            />
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(share.embedCode, "embed")}
              >
                {copiedEmbed ? (
                  <>
                    <Check className="size-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-4" />
                    Copy Code
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <Label>Preview</Label>
            <div className="border rounded-lg p-4 bg-accent/20">
              <div className="aspect-video bg-white border rounded flex items-center justify-center text-sm text-muted-foreground">
                Test embed preview
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
