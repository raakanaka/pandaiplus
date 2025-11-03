import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTestV2 } from "@/hooks/use-test-v2";
import { useParams } from "@tanstack/react-router";
import { Upload, X } from "lucide-react";

export default function DesignPage() {
  const { testId } = useParams({ from: "/(organizer)/app/tests/$testId" });
  const { design, updateDesign } = useTestV2(testId);

  return (
    <div className="space-y-6">
      {/* Branding Card */}
      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
          <CardDescription>
            Customize your test appearance with logo and colors
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Logo */}
          <div className="space-y-2">
            <Label>Logo</Label>
            {design.logo ? (
              <div className="flex items-center gap-4">
                <img
                  src={design.logo}
                  alt="Logo"
                  className="size-20 object-contain border rounded"
                />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Current logo</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => updateDesign({ logo: undefined })}
                  >
                    <X className="size-4" />
                    Remove Logo
                  </Button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="size-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG up to 2MB
                </p>
                <Button variant="outline" size="sm" className="mt-4">
                  Upload Logo
                </Button>
              </div>
            )}
          </div>

          {/* Cover Image */}
          <div className="space-y-2">
            <Label>Cover Image (Optional)</Label>
            {design.coverImage ? (
              <div className="space-y-2">
                <img
                  src={design.coverImage}
                  alt="Cover"
                  className="w-full h-40 object-cover border rounded"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateDesign({ coverImage: undefined })}
                >
                  <X className="size-4" />
                  Remove Cover Image
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="size-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  Add a cover image for your test
                </p>
                <p className="text-xs text-muted-foreground">
                  Recommended size: 1200x400px
                </p>
                <Button variant="outline" size="sm" className="mt-4">
                  Upload Cover Image
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Theme & Colors Card */}
      <Card>
        <CardHeader>
          <CardTitle>Theme & Colors</CardTitle>
          <CardDescription>
            Customize the color scheme of your test
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Primary Color */}
          <div className="space-y-2">
            <Label htmlFor="primaryColor">Primary Color</Label>
            <div className="flex gap-2">
              <Input
                id="primaryColor"
                type="color"
                value={design.primaryColor}
                onChange={(e) => updateDesign({ primaryColor: e.target.value })}
                className="w-20 h-10"
              />
              <Input
                value={design.primaryColor}
                onChange={(e) => updateDesign({ primaryColor: e.target.value })}
                placeholder="#000000"
                className="flex-1"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Used for buttons, links, and accents
            </p>
          </div>

          {/* Background Color */}
          <div className="space-y-2">
            <Label htmlFor="backgroundColor">Background Color</Label>
            <div className="flex gap-2">
              <Input
                id="backgroundColor"
                type="color"
                value={design.backgroundColor}
                onChange={(e) => updateDesign({ backgroundColor: e.target.value })}
                className="w-20 h-10"
              />
              <Input
                value={design.backgroundColor}
                onChange={(e) => updateDesign({ backgroundColor: e.target.value })}
                placeholder="#ffffff"
                className="flex-1"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Main background color for the test
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Typography Card */}
      <Card>
        <CardHeader>
          <CardTitle>Typography</CardTitle>
          <CardDescription>
            Choose the font for your test
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Font Family */}
          <div className="space-y-2">
            <Label htmlFor="fontFamily">Font Family</Label>
            <Select
              value={design.fontFamily}
              onValueChange={(value) => updateDesign({ fontFamily: value })}
            >
              <SelectTrigger id="fontFamily">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Inter">Inter</SelectItem>
                <SelectItem value="Roboto">Roboto</SelectItem>
                <SelectItem value="Open Sans">Open Sans</SelectItem>
                <SelectItem value="Lato">Lato</SelectItem>
                <SelectItem value="Montserrat">Montserrat</SelectItem>
                <SelectItem value="Poppins">Poppins</SelectItem>
                <SelectItem value="Playfair Display">Playfair Display</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Preview */}
          <div className="border rounded-lg p-4 space-y-2">
            <p className="text-xs text-muted-foreground mb-2">Preview</p>
            <div style={{ fontFamily: design.fontFamily }}>
              <h3 className="text-xl font-semibold mb-2">Sample Question</h3>
              <p className="text-base">
                This is how your test questions will appear to participants.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Custom CSS Card */}
      <Card>
        <CardHeader>
          <CardTitle>Custom CSS (Advanced)</CardTitle>
          <CardDescription>
            Add custom CSS to further customize your test appearance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customCSS">Custom CSS</Label>
            <Textarea
              id="customCSS"
              value={design.customCSS || ""}
              onChange={(e) => updateDesign({ customCSS: e.target.value })}
              placeholder="/* Enter your custom CSS here */"
              rows={8}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Advanced: Add custom CSS to override default styles
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button size="lg">Save Changes</Button>
      </div>
    </div>
  );
}
