import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Copy, Dices, Shield, Check, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";

type PasswordSectionProps = {
  testId: string;
  initialPassword?: string | null;
};

export function PasswordSection({
  testId,
  initialPassword,
}: PasswordSectionProps) {
  const [requirePassword, setRequirePassword] = useState(!!initialPassword);
  const [password, setPassword] = useState(initialPassword || "");
  const updateAccessSettings = useMutation(
    api.organizer.testAccess.updateAccessSettings,
  );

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
      chars.charAt(Math.floor(Math.random() * chars.length)),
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
        <div className="flex items-center justify-between">
          <CardTitle>Password Protection</CardTitle>
          <Button
            variant={requirePassword ? "secondary" : "default"}
            onClick={() => handleToggle(!requirePassword)}
          >
            {requirePassword ? (
              <>
                <Check className="size-4 mr-1" />
                Enabled
              </>
            ) : (
              <>
                <Plus className="size-4 mr-1" />
                Enable
              </>
            )}
          </Button>
        </div>
        <CardDescription>Require a password to access the test</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <AnimatePresence>
          {requirePassword && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div onBlur={handlePasswordBlur} className="space-y-2">
                <Label htmlFor="password">Test password</Label>
                <div className="flex items-center gap-2 max-w-xs">
                  <div className="relative flex-1">
                    <Input
                      id="password"
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="pr-10"
                    />
                    {password && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleCopy}
                        className="absolute right-0 top-0 h-full hover:bg-transparent"
                        title="Copy password"
                      >
                        <Copy className="size-4" />
                      </Button>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGenerate}
                    title="Generate random password"
                  >
                    Generate
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
