import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { CheckIcon } from "@phosphor-icons/react/dist/csr/Check";
import { WarningCircleIcon } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { toast } from "sonner";
import LayoutTransition from '@/components/layout/layout-transition';

export const Route = createFileRoute('/(organizer)/app/user-groups/create')({
  component: ()=> (
    <LayoutTransition>
      <RouteComponent />
    </LayoutTransition>
  ),
  head: () => ({
    meta: [
      {
        title: "Create User Group | Evaly",
      },
      {
        name: "description",
        content: "Create a reusable group of participants for your tests",
      },
    ],
  }),
})

type EmailValidation = {
  email: string;
  status: "valid" | "invalid" | "duplicate";
};

function RouteComponent() {
  const navigate = useNavigate();
  const createGroup = useMutation(api.organizer.userGroup.createUserGroup);

  // Form state
  const [groupName, setGroupName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [bulkEmails, setBulkEmails] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [validatedEmails, setValidatedEmails] = useState<EmailValidation[]>([]);
  const [bulkAddOpen, setBulkAddOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Email validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleBulkEmailsChange = (value: string) => {
    setBulkEmails(value);

    const emails = value
      .split(/[\n,;]/)
      .map(email => email.trim())
      .filter(email => email.length > 0);

    const validated: EmailValidation[] = [];
    const seen = new Set<string>();

    for (const email of emails) {
      if (!validateEmail(email)) {
        validated.push({ email, status: "invalid" });
      } else if (members.includes(email)) {
        validated.push({ email, status: "duplicate" });
      } else if (seen.has(email)) {
        validated.push({ email, status: "duplicate" });
      } else {
        validated.push({ email, status: "valid" });
        seen.add(email);
      }
    }

    setValidatedEmails(validated);
  };

  const handleAddMember = () => {
    if (memberEmail && validateEmail(memberEmail) && !members.includes(memberEmail)) {
      setMembers([...members, memberEmail]);
      setMemberEmail("");
    }
  };

  const handleBulkAddMembers = () => {
    const validEmails = validatedEmails
      .filter(v => v.status === "valid")
      .map(v => v.email);

    setMembers([...members, ...validEmails]);
    setBulkEmails("");
    setValidatedEmails([]);
    setBulkAddOpen(false);
  };

  const handleRemoveMember = (email: string) => {
    setMembers(members.filter(m => m !== email));
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || members.length === 0) return;

    setIsCreating(true);
    try {
      await createGroup({
        name: groupName,
        members: members,
      });
      toast.success("Group created successfully");
      navigate({ to: "/app/user-groups" });
    } catch (error) {
      toast.error("Failed to create group");
      console.error(error);
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <Link to="/app/user-groups">
          <Button variant="ghost" size="sm" className="-ml-3 mb-2">
            <ArrowLeftIcon className="size-4" />
            Back
          </Button>
        </Link>
        <h1 className="text-2xl font-medium tracking-tight">Create User Group</h1>
        <p className="text-muted-foreground mt-1">
          Create a reusable group of participants for your tests
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Group Information</CardTitle>
          <CardDescription>Basic details about this group</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">Group Name *</Label>
            <Input
              id="group-name"
              placeholder="e.g., Computer Science 101"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle>Members *</CardTitle>
          <CardDescription>Add participants to this group</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add member controls */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2 flex-1">
              <Input
                type="search"
                placeholder="Search email address"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddMember();
                  }
                }}
              />
              <Button onClick={handleAddMember} variant="outline">
                <PlusIcon className="size-4" />
                Add
              </Button>
            </div>

            {/* Bulk Add Dialog */}
            <Dialog
              open={bulkAddOpen}
              onOpenChange={(open) => {
                setBulkAddOpen(open);
                if (!open) {
                  setBulkEmails("");
                  setValidatedEmails([]);
                }
              }}
            >
              <DialogTrigger asChild>
                <Button variant="outline">
                  <EnvelopeIcon className="size-4" />
                  Bulk Add
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Bulk Add Members</DialogTitle>
                  <DialogDescription>
                    Enter multiple email addresses at once
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <textarea
                      placeholder="Enter multiple emails (one per line, or comma/semicolon separated)"
                      value={bulkEmails}
                      onChange={(e) => handleBulkEmailsChange(e.target.value)}
                      className="w-full min-h-[120px] p-3 text-sm border rounded-md resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      Separate emails with commas, semicolons, or new lines
                    </p>
                  </div>

                  {/* Validation Summary */}
                  {validatedEmails.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="text-muted-foreground">
                            Valid: <span className="font-medium text-foreground">
                              {validatedEmails.filter(v => v.status === "valid").length}
                            </span>
                          </span>
                        </div>
                        {validatedEmails.filter(v => v.status === "invalid").length > 0 && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">
                              Invalid: <span className="font-medium text-foreground">
                                {validatedEmails.filter(v => v.status === "invalid").length}
                              </span>
                            </span>
                          </div>
                        )}
                        {validatedEmails.filter(v => v.status === "duplicate").length > 0 && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">
                              Duplicate: <span className="font-medium text-foreground">
                                {validatedEmails.filter(v => v.status === "duplicate").length}
                              </span>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Preview List */}
                      <div className="border rounded-md max-h-[240px] overflow-y-auto">
                        <div className="divide-y">
                          {validatedEmails.map((validated, idx) => (
                            <div
                              key={idx}
                              className={`flex items-center gap-2 p-2 text-sm ${
                                validated.status === "valid"
                                  ? ""
                                  : validated.status === "invalid"
                                  ? "bg-red-50 dark:bg-red-950/20"
                                  : "bg-yellow-50 dark:bg-yellow-950/20"
                              }`}
                            >
                              {validated.status === "valid" && (
                                <CheckIcon className="size-4 text-green-600 shrink-0" />
                              )}
                              {validated.status === "invalid" && (
                                <WarningCircleIcon className="size-4 text-red-600 shrink-0" />
                              )}
                              {validated.status === "duplicate" && (
                                <WarningCircleIcon className="size-4 text-yellow-600 shrink-0" />
                              )}
                              <span className="flex-1 font-mono break-all">{validated.email}</span>
                              <span className="text-xs text-muted-foreground capitalize shrink-0">
                                {validated.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={handleBulkAddMembers}
                    variant="default"
                    className="w-full"
                    disabled={validatedEmails.filter(v => v.status === "valid").length === 0}
                  >
                    <PlusIcon className="size-4" />
                    Add {validatedEmails.filter(v => v.status === "valid").length} Valid Email{validatedEmails.filter(v => v.status === "valid").length !== 1 ? 's' : ''}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Members List */}
          {members.length > 0 ? (
            <div className="border rounded-md max-h-[300px] overflow-y-auto">
              <div className="divide-y">
                {members.map((email, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 text-sm">
                    <EnvelopeIcon className="size-4 text-muted-foreground shrink-0" />
                    <span className="flex-1 font-mono break-all">{email}</span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleRemoveMember(email)}
                    >
                      <TrashIcon className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md">
              <EnvelopeIcon className="size-6 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No members added yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <Link to="/app/user-groups">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button
          onClick={handleCreateGroup}
          disabled={!groupName.trim() || members.length === 0 || isCreating}
        >
          {isCreating ? "Creating..." : "Create Group"}
        </Button>
      </div>
    </div>
  )
}
