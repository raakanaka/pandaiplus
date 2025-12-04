import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CopyIcon } from "@phosphor-icons/react/dist/csr/Copy";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { LockKeyIcon } from "@phosphor-icons/react/dist/csr/LockKey";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

type PasswordSectionProps = {
  testId: string;
  initialPassword?: string | null;
};

type PasswordFormValues = {
  password: string;
};

const generatePassword = () => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  return Array.from({ length: 12 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length)),
  ).join("");
};

export function PasswordSection({
  testId,
  initialPassword,
}: PasswordSectionProps) {
  const [requirePassword, setRequirePassword] = useState(!!initialPassword);
  const updateAccessSettings = useMutation(
    api.organizer.testAccess.updateAccessSettings,
  );

  const {
    register,
    watch,
    setValue,
    reset,
  } = useForm<PasswordFormValues>({
    defaultValues: {
      password: initialPassword || "",
    },
  });

  const password = watch("password");

  useEffect(() => {
    setRequirePassword(!!initialPassword);
    reset({ password: initialPassword || "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPassword]);

  const handleToggle = async (checked: boolean) => {
    setRequirePassword(checked);
    if (!checked) {
      setValue("password", "");
      try {
        await updateAccessSettings({
          testId: testId as Id<"test">,
          password: null,
        });
        toast.success("Password protection disabled");
      } catch (error) {
        const errorMessage = getErrorMessage(error, "Failed to disable password");
        toast.error(errorMessage);
        console.error("Error disabling password:", error);
      }
    } else {
      // Generate a random password when enabling for the first time
      const generated = generatePassword();
      setValue("password", generated);
      try {
        await updateAccessSettings({
          testId: testId as Id<"test">,
          password: generated,
        });
        toast.success("Password protection enabled");
      } catch (error) {
        const errorMessage = getErrorMessage(error, "Failed to enable password");
        toast.error(errorMessage);
        console.error("Error enabling password:", error);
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
    } catch (error) {
      const errorMessage = getErrorMessage(error, "Failed to save password");
      toast.error(errorMessage);
      console.error("Error saving password:", error);
    }
  };

  const handleGenerate = () => {
    const generated = generatePassword();
    setValue("password", generated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(password);
    toast.success("Password copied");
  };

  return (
    <div className="rounded-2xl border bg-card overflow-hidden">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <LockKeyIcon className="size-4 text-amber-600" weight="fill" />
          </div>
          <div>
            <h3 className="text-sm font-medium">Password Protection</h3>
            <p className="text-xs text-muted-foreground">
              Require a password to access the test
            </p>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {requirePassword && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="p-4 border-b">
              <div onBlur={handlePasswordBlur} className="space-y-2">
                <Label htmlFor="password">Test password</Label>
                <div className="flex items-center gap-2 max-w-xs">
                  <div className="relative flex-1">
                    <Input
                      id="password"
                      type="text"
                      placeholder="Enter password"
                      className="pr-10"
                      {...register("password", {
                        required: requirePassword,
                        minLength: {
                          value: 4,
                          message: "Password must be at least 4 characters",
                        },
                      })}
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
                        <CopyIcon className="size-4" />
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="px-4 py-3 flex justify-end gap-2 bg-muted/30">
        {requirePassword ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => handleToggle(false)}
          >
            Disable
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() => handleToggle(true)}
          >
            <PlusIcon className="size-4 mr-1" />
            Enable
          </Button>
        )}
      </div>
    </div>
  );
}
