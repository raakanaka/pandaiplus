;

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
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";
import { useState } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react/dist/csr/CircleNotch";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { useConvexErrorHandler } from "@/components/providers/convex-error-provider";

interface InviteMemberFormProps {
  organizationId: Id<"organization">;
}

export const InviteMemberForm = ({ organizationId }: InviteMemberFormProps) => {
  const { handleError } = useConvexErrorHandler();
  const createInvitation = useMutation(api.organizer.invitation.createInvitation);

  const [isInviting, setIsInviting] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    role: "admin" as "owner" | "admin",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email) {
      toast.error("Please enter an email address");
      return;
    }

    setIsInviting(true);
    try {
      await createInvitation({
        organizationId,
        email: formData.email,
        role: formData.role,
      });

      // Email is sent automatically by the backend via scheduler
      toast.success(`Invitation sent to ${formData.email}`);

      // Reset form
      setFormData({
        email: "",
        role: "admin",
      });
    } catch (error) {
      handleError(error);
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Email Input */}
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <div className="relative">
            <EnvelopeIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="colleague@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={isInviting}
              required
              className="pl-10"
            />
          </div>
        </div>

        {/* Role Select */}
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Select
            value={formData.role}
            onValueChange={(value: "owner" | "admin") =>
              setFormData({ ...formData, role: value })
            }
            disabled={isInviting}
          >
            <SelectTrigger id="role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Submit Button */}
      <Button type="submit" disabled={isInviting} className="gap-2">
        {isInviting && <CircleNotchIcon className="size-4 animate-spin" />}
        Send Invitation
      </Button>
    </form>
  );
};
