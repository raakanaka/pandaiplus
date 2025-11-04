import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Copy, Dices, Shield } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";

type PasswordSectionProps = {
  testId: string;
  initialPassword?: string | null;
};

export function PasswordSection({ testId, initialPassword }: PasswordSectionProps) {
  const [requirePassword, setRequirePassword] = useState(!!initialPassword);
  const [password, setPassword] = useState(initialPassword || "");
  const updateAccessSettings = useMutation(api.organizer.testAccess.updateAccessSettings);

  useEffect(() => {
    setRequirePassword(!!initialPassword);
    setPassword(initialPassword || "");
  }, [initialPassword]);

  const handleToggle = async (checked: boolean) => {
    setRequirePassword(checked);
    if (!checked) {
      setPassword("");
      try {
        await updateAccessSettings({
          testId: testId as Id<"test">,
          password: null,
        });
        toast.success("Password protection disabled");
      } catch (error: any) {
        toast.error(error.message || "Failed to disable password");
      }
    }
  };

  const handlePasswordBlur = async () => {
    if (!requirePassword || !password) return;
    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        password,
      });
      toast.success("Password saved");
    } catch (error: any) {
      toast.error(error.message || "Failed to save password");
    }
  };

  const handleGenerate = () => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    const generated = Array.from({ length: 12 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");
    setPassword(generated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(password);
    toast.success("Password copied");
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="size-5" />
          <CardTitle>Password Protection</CardTitle>
        </div>
        <CardDescription>Require a password to access the test</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="require-password">Require password</Label>
          <Switch
            id="require-password"
            checked={requirePassword}
            onCheckedChange={handleToggle}
          />
        </div>
        <AnimatePresence>
          {requirePassword && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div onBlur={handlePasswordBlur} className="space-y-2">
                <Label htmlFor="password">Test password</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="password"
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleGenerate}
                    title="Generate random password"
                  >
                    <Dices className="size-4" />
                  </Button>
                  {password && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={handleCopy}
                      title="Copy password"
                    >
                      <Copy className="size-4" />
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
