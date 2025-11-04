import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Mail, Trash2, CheckIcon, AlertCircle, ArrowLeft } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute('/(organizer)/app/user-groups/$id')({
  component: RouteComponent,
})

type EmailValidation = {
  email: string;
  status: "valid" | "invalid" | "duplicate";
};

function RouteComponent() {
  const { id } = Route.useParams();

  // Mock data (will be replaced with Convex query)
  const mockGroups = [
    {
      id: "1",
      name: "Computer Science 101",
      description: "Students enrolled in CS101 course",
      members: ["student1@university.edu", "student2@university.edu", "student3@university.edu"],
      createdAt: "2024-11-01",
    },
    {
      id: "2",
      name: "Web Development Bootcamp",
      description: "Full-stack web development cohort",
      members: ["dev1@bootcamp.com", "dev2@bootcamp.com"],
      createdAt: "2024-11-02",
    },
  ];

  const group = mockGroups.find(g => g.id === id);

  // Form state
  const [groupName, setGroupName] = useState(group?.name || "");
  const [groupDescription, setGroupDescription] = useState(group?.description || "");
  const [memberEmail, setMemberEmail] = useState("");
  const [bulkEmails, setBulkEmails] = useState("");
  const [members, setMembers] = useState<string[]>(group?.members || []);
  const [validatedEmails, setValidatedEmails] = useState<EmailValidation[]>([]);
  const [bulkAddOpen, setBulkAddOpen] = useState(false);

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

  const handleSave = () => {
    if (!groupName.trim() || members.length === 0) return;

    // TODO: Update group via Convex mutation
    console.log("Updating group:", { id, groupName, groupDescription, members });
  };

  if (!group) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <h2 className="text-lg font-medium">Group not found</h2>
        <p className="text-muted-foreground mt-2">This group doesn't exist or has been deleted.</p>
        <Link to="/app/user-groups">
          <Button className="mt-4" variant="outline">
            <ArrowLeft className="size-4" />
            Back to Groups
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link to="/app/user-groups">
            <Button variant="ghost" size="sm" className="-ml-3 mb-2">
              <ArrowLeft className="size-4" />
              Back to Groups
            </Button>
          </Link>
          <h1 className="text-2xl font-medium tracking-tight">Edit Group</h1>
          <p className="text-muted-foreground mt-1">
            Update group information and manage members
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={!groupName.trim() || members.length === 0}
        >
          Save Changes
        </Button>
      </div>

      {/* Group Info Form */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="group-name">Group Name *</Label>
          <Input
            id="group-name"
            placeholder="e.g., Computer Science 101"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="group-description">Description (Optional)</Label>
          <Input
            id="group-description"
            placeholder="Brief description of this group"
            value={groupDescription}
            onChange={(e) => setGroupDescription(e.target.value)}
          />
        </div>
      </div>

      {/* Members Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium">Members</h2>
            <p className="text-sm text-muted-foreground">
              Manage participants in this group
            </p>
          </div>

          {/* Add member controls */}
          <div className="flex items-center gap-2">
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
              className="w-xs"
            />
            <Button onClick={handleAddMember} variant="outline">
              <Plus className="size-4" />
              Add
            </Button>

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
                  <Mail className="size-4" />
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
                                <AlertCircle className="size-4 text-red-600 shrink-0" />
                              )}
                              {validated.status === "duplicate" && (
                                <AlertCircle className="size-4 text-yellow-600 shrink-0" />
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
                    <Plus className="size-4" />
                    Add {validatedEmails.filter(v => v.status === "valid").length} Valid Email{validatedEmails.filter(v => v.status === "valid").length !== 1 ? 's' : ''}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Members Table */}
        {members.length > 0 ? (
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((email, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Mail className="size-4 text-muted-foreground" />
                        <span className="font-mono text-sm">{email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleRemoveMember(email)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground border border-dashed rounded-md">
            <Mail className="size-6 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No members added yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
