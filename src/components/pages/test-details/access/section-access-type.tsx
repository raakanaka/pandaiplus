import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";

type AccessTypeSectionProps = {
  testId: string;
  initialValue: "public" | "private";
  children?: React.ReactNode;
};

export function AccessTypeSection({
  testId,
  initialValue,
  children,
}: AccessTypeSectionProps) {
  const [accessType, setAccessType] = useState<"public" | "private">(
    initialValue,
  );
  const updateAccessSettings = useMutation(
    api.organizer.testAccess.updateAccessSettings,
  );
  const { handleError } = useConvexErrorHandler();

  useEffect(() => {
    setAccessType(initialValue);
  }, [initialValue]);

  const handleChange = async (value: "public" | "private") => {
    setAccessType(value);
    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        access: value,
      });
      toast.success("Access type updated");
    } catch (error) {
      handleError(error, "Failed to update access type");
      setAccessType(initialValue); // Revert on error
    }
  };

  return (
    <div className="rounded-2xl border bg-card overflow-hidden">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <UsersIcon className="size-4 text-blue-600" weight="fill" />
          </div>
          <div>
            <h3 className="text-sm font-medium">Access Control</h3>
            <p className="text-xs text-muted-foreground">
              Choose who is allowed to take this test
            </p>
          </div>
        </div>
      </div>
      <div className="p-4 space-y-4">
        <RadioGroup
          value={accessType}
          onValueChange={(val) => handleChange(val as "public" | "private")}
        >
          <div className="flex items-start space-x-3 space-y-0">
            <RadioGroupItem value="public" id="public" className="mt-1" />
            <div className="flex-1">
              <Label htmlFor="public" className="font-medium cursor-pointer">
                Public - Anyone with the link
              </Label>
              <p className="text-sm text-muted-foreground">
                Anyone who has the link can access and take the test
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3 space-y-0">
            <RadioGroupItem value="private" id="private" className="mt-1" />
            <div className="flex-1">
              <Label htmlFor="private" className="font-medium cursor-pointer">
                Private - Whitelist only
              </Label>
              <p className="text-sm text-muted-foreground">
                Only whitelisted emails can access the test
              </p>
            </div>
          </div>
        </RadioGroup>
        {children}
      </div>
    </div>
  );
}
