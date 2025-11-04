import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, XCircle, Plus, Users, Shield, Copy, Dices, Mail, Trash2, UserPlus, AlertCircle, CheckIcon, ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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

export default function AccessPage() {
  // State for access controls
  const [accessType, setAccessType] = useState<"public" | "private">("private");
  const [requirePassword, setRequirePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [restrictByEmail, setRestrictByEmail] = useState(false);
  const [emailDomains, setEmailDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [enableScheduling, setEnableScheduling] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState("10:00:00");
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [endTime, setEndTime] = useState("18:00:00");
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [restrictByIP, setRestrictByIP] = useState(false);
  const [ipWhitelist, setIpWhitelist] = useState<string[]>([]);
  const [newIp, setNewIp] = useState("");

  // Invitation state
  const [inviteEmail, setInviteEmail] = useState("");
  const [bulkEmails, setBulkEmails] = useState("");
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [groupsDialogOpen, setGroupsDialogOpen] = useState(false);
  const [viewGroupDialogOpen, setViewGroupDialogOpen] = useState(false);
  const [selectedGroupToView, setSelectedGroupToView] = useState<string | null>(null);

  // Bulk validation state
  type EmailValidation = {
    email: string;
    status: "valid" | "invalid" | "duplicate";
  };
  const [validatedEmails, setValidatedEmails] = useState<EmailValidation[]>([]);

  // Unified participants list (can be individuals or groups)
  type Participant =
    | { type: "individual"; id: string; email: string; addedAt: string; }
    | { type: "group"; id: string; groupId: string; name: string; members: number; };

  const [participants, setParticipants] = useState<Participant[]>([
    { type: "individual", id: "1", email: "john@example.com", addedAt: "2024-11-04" },
    { type: "individual", id: "2", email: "jane@example.com", addedAt: "2024-11-03" },
  ]);

  // Mock available groups (will come from /app/participants)
  const [availableGroups] = useState([
    { id: "1", name: "Computer Science 101", members: 45, memberEmails: ["student1@university.edu", "student2@university.edu", "student3@university.edu"] },
    { id: "2", name: "Web Development Bootcamp", members: 32, memberEmails: ["dev1@bootcamp.com", "dev2@bootcamp.com"] },
    { id: "3", name: "Advanced Programming", members: 28, memberEmails: ["adv1@university.edu", "adv2@university.edu"] },
  ]);

  const [selectedGroupsForAdd, setSelectedGroupsForAdd] = useState<string[]>([]);

  const handleAddDomain = () => {
    if (newDomain && !emailDomains.includes(newDomain)) {
      setEmailDomains([...emailDomains, newDomain]);
      setNewDomain("");
    }
  };

  const handleRemoveDomain = (domain: string) => {
    setEmailDomains(emailDomains.filter((item) => item !== domain));
  };

  const handleAddIp = () => {
    if (newIp && !ipWhitelist.includes(newIp)) {
      setIpWhitelist([...ipWhitelist, newIp]);
      setNewIp("");
    }
  };

  const handleRemoveIp = (ip: string) => {
    setIpWhitelist(ipWhitelist.filter((item) => item !== ip));
  };

  const handleAddParticipant = () => {
    if (inviteEmail && !participants.find(p => p.type === "individual" && p.email === inviteEmail)) {
      setParticipants([
        ...participants,
        {
          type: "individual",
          id: Date.now().toString(),
          email: inviteEmail,
          addedAt: new Date().toISOString().split('T')[0],
        },
      ]);
      setInviteEmail("");
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleBulkEmailsChange = (value: string) => {
    setBulkEmails(value);

    // Parse and validate emails
    const emails = value
      .split(/[\n,;]/)
      .map(email => email.trim())
      .filter(email => email.length > 0);

    const validated: EmailValidation[] = [];
    const seen = new Set<string>();

    for (const email of emails) {
      if (!validateEmail(email)) {
        validated.push({ email, status: "invalid" });
      } else if (participants.find(p => p.type === "individual" && p.email === email)) {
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

  const handleBulkAdd = () => {
    const validEmails = validatedEmails
      .filter(v => v.status === "valid")
      .map(v => v.email);

    const newParticipants: Participant[] = validEmails.map(email => ({
      type: "individual",
      id: Date.now().toString() + Math.random(),
      email,
      addedAt: new Date().toISOString().split('T')[0],
    }));

    setParticipants([...participants, ...newParticipants]);
    setBulkDialogOpen(false);
  };

  const handleToggleGroupForAdd = (groupId: string) => {
    setSelectedGroupsForAdd(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleAddGroups = () => {
    const newGroupParticipants: Participant[] = [];

    for (const groupId of selectedGroupsForAdd) {
      // Skip if group already added
      if (participants.find(p => p.type === "group" && p.groupId === groupId)) continue;

      const group = availableGroups.find(g => g.id === groupId);
      if (group) {
        newGroupParticipants.push({
          type: "group",
          id: Date.now().toString() + Math.random(),
          groupId: group.id,
          name: group.name,
          members: group.members,
        });
      }
    }

    setParticipants([...participants, ...newGroupParticipants]);
    setSelectedGroupsForAdd([]);
    setGroupsDialogOpen(false);
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants(participants.filter((p) => p.id !== id));
  };

  const handleViewGroup = (groupId: string) => {
    setSelectedGroupToView(groupId);
    setViewGroupDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-medium tracking-tight">Access Control</h2>
        <p className="text-muted-foreground mt-1">
          Manage who can access this test and when
        </p>
      </div>

      {/* Step 1: Who can access */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="size-5" />
            <CardTitle>Who can access this test?</CardTitle>
          </div>
          <CardDescription>
            Choose who is allowed to take this test
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={accessType}
            onValueChange={(value) =>
              setAccessType(value as "public" | "private")
            }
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
        </CardContent>

        <AnimatePresence>
          {accessType === "public" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mx-6 mb-4 border p-4 border-dashed rounded-xs">
                <p className="text-sm text-muted-foreground mb-3">
                  Additional Requirements (Optional)
                </p>

                {/* Password Protection */}
                <div className="flex items-center">
                  <Label
                    htmlFor="require-password"
                    className="text-foreground w-44"
                  >
                    Require password
                  </Label>
                  <Switch
                    id="require-password"
                    checked={requirePassword}
                    onCheckedChange={setRequirePassword}
                  />
                </div>
                <AnimatePresence>
                  {requirePassword && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-2 overflow-hidden"
                    >
                      <div className="flex items-center gap-2 mt-2">
                        <div className="relative w-xs">
                          <Input
                            id="password"
                            type="text"
                            placeholder="Enter password"
                            className="pr-10"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0 h-full px-3 "
                          >
                            <Copy className="size-4" />
                          </Button>
                        </div>
                        <Button variant="outline">
                          <Dices className="size-4" />
                          Generate
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email Domain Restrictions */}
                <div className="mt-5">
                  <div className="flex items-center">
                    <Label
                      htmlFor="restrict-email"
                      className="text-foreground w-44"
                    >
                      Restrict by email domain
                    </Label>
                    <Switch
                      id="restrict-email"
                      checked={restrictByEmail} 
                      onCheckedChange={setRestrictByEmail}
                    />
                  </div>
                  <AnimatePresence>
                    {restrictByEmail && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="flex gap-2 mt-2 mb-2">
                          <Input
                            placeholder="Enter domain (e.g., company.com)"
                            value={newDomain}
                            onChange={(e) => setNewDomain(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddDomain();
                              }
                            }}
                            className="w-xs"
                          />
                          <Button onClick={handleAddDomain} variant="outline">
                            <Plus className="size-4" />
                            Add
                          </Button>
                        </div>
                        {emailDomains.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {emailDomains.map((domain) => (
                              <Badge
                                key={domain}
                                variant="secondary"
                                className="gap-1"
                              >
                                @{domain}
                                <button
                                  onClick={() => handleRemoveDomain(domain)}
                                  className="ml-1 hover:text-destructive"
                                >
                                  <XCircle className="size-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Only users with these email domains can access
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {accessType === "private" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mx-6 mb-4 border p-4 border-dashed rounded-xs">
                <p className="text-sm text-muted-foreground mb-3">
                  Manage Participants
                </p>

                {/* Add Participants Section */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  {/* Left side: Inline form for individual emails */}
                  <div className="flex gap-2">
                    <Input
                      type="search"
                      placeholder="Search email address"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddParticipant();
                        }
                      }}
                      className="w-xs"
                    />
                    <Button onClick={handleAddParticipant} variant="outline">
                      <Plus className="size-4" />
                      Add
                    </Button>
                  </div>

                  {/* Right side: Action buttons for bulk and groups */}
                  <div className="flex gap-2">
                    <Dialog
                      open={bulkDialogOpen}
                      onOpenChange={(open) => {
                        setBulkDialogOpen(open);
                        if (!open) {
                          // Reset when dialog closes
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
                          <DialogTitle>Bulk Add</DialogTitle>
                          <DialogDescription>
                            Enter multiple email addresses to add to the whitelist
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
                                    <AlertCircle className="size-4 text-red-600" />
                                    <span className="text-muted-foreground">
                                      Invalid: <span className="font-medium text-foreground">
                                        {validatedEmails.filter(v => v.status === "invalid").length}
                                      </span>
                                    </span>
                                  </div>
                                )}
                                {validatedEmails.filter(v => v.status === "duplicate").length > 0 && (
                                  <div className="flex items-center gap-1.5">
                                    <AlertCircle className="size-4 text-yellow-600" />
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
                            onClick={handleBulkAdd}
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

                    <Dialog open={groupsDialogOpen} onOpenChange={setGroupsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline">
                          <Users className="size-4" />
                          Add Groups
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Participant Groups</DialogTitle>
                          <DialogDescription>
                            Select groups to add to this test
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          {availableGroups.length > 0 ? (
                            <>
                              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                                {availableGroups.map((group) => (
                                  <div
                                    key={group.id}
                                    className="flex items-center gap-3 p-3 border rounded-md hover:bg-accent/50 transition-colors"
                                  >
                                    <Checkbox
                                      id={`add-group-${group.id}`}
                                      checked={selectedGroupsForAdd.includes(group.id)}
                                      onCheckedChange={() => handleToggleGroupForAdd(group.id)}
                                    />
                                    <div className="flex-1">
                                      <Label htmlFor={`add-group-${group.id}`} className="cursor-pointer font-medium">
                                        {group.name}
                                      </Label>
                                      <p className="text-xs text-muted-foreground">
                                        {group.members} members
                                      </p>
                                    </div>
                                    {selectedGroupsForAdd.includes(group.id) && (
                                      <Badge variant="default">Selected</Badge>
                                    )}
                                  </div>
                                ))}
                              </div>
                              <Button
                                onClick={handleAddGroups}
                                variant="default"
                                className="w-full"
                                disabled={selectedGroupsForAdd.length === 0}
                              >
                                <Plus className="size-4" />
                                Add {selectedGroupsForAdd.length > 0 ? `${selectedGroupsForAdd.length} ` : ''}Group{selectedGroupsForAdd.length !== 1 ? 's' : ''}
                              </Button>
                            </>
                          ) : (
                            <div className="text-center py-8 text-muted-foreground">
                              <Users className="size-8 mx-auto mb-2 opacity-50" />
                              <p className="text-sm">No participant groups yet</p>
                              <Button variant="link" className="mt-2">
                                Create your first group
                              </Button>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                {/* Participants Table */}
                {participants.length > 0 ? (
                  <>
                    <div className="border rounded-t-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Participant</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead className="w-[100px]">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {participants.map((participant) => (
                            <TableRow
                              key={participant.id}
                              className={participant.type === "group" ? "cursor-pointer hover:bg-accent/50" : ""}
                              onClick={() => participant.type === "group" && handleViewGroup(participant.groupId)}
                            >
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  {participant.type === "individual" ? (
                                    <>
                                      <Mail className="size-4 text-muted-foreground" />
                                      <div>
                                        <p className="text-sm font-medium">{participant.email}</p>
                                        <p className="text-xs text-muted-foreground">
                                          Added {participant.addedAt}
                                        </p>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <Users className="size-4 text-primary" />
                                      <div>
                                        <p className="text-sm font-medium">{participant.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                          {participant.members} members
                                        </p>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                {participant.type === "individual" ? (
                                  <Badge variant="outline">Individual</Badge>
                                ) : (
                                  <Badge variant="secondary">Group</Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveParticipant(participant.id);
                                  }}
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Total Participants Summary */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-b-md text-sm border  border-t-0">
                      <span className="text-muted-foreground">Total Participants</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {participants.filter(p => p.type === "individual").length +
                           participants.filter(p => p.type === "group").reduce((sum, p) => sum + p.members, 0)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({participants.filter(p => p.type === "individual").length} individual + {" "}
                          {participants.filter(p => p.type === "group").reduce((sum, p) => sum + p.members, 0)} from groups)
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md">
                    <UserPlus className="size-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No participants added yet</p>
                    <p className="text-xs mt-1">Add individual emails or groups to get started</p>
                  </div>
                )}

                {/* Dialog to view group members */}
                <Dialog open={viewGroupDialogOpen} onOpenChange={setViewGroupDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {selectedGroupToView && availableGroups.find(g => g.id === selectedGroupToView)?.name}
                      </DialogTitle>
                      <DialogDescription>
                        Group members
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                      {selectedGroupToView && availableGroups.find(g => g.id === selectedGroupToView)?.memberEmails.map((email, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-2 border rounded-md">
                          <Mail className="size-4 text-muted-foreground" />
                          <p className="text-sm">{email}</p>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Step 2: When is it available */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CalendarIcon className="size-5" />
            <CardTitle>When is it available?</CardTitle>
          </div>
          <CardDescription>
            Schedule your test to enable sharing
          </CardDescription>
        </CardHeader>
        <AnimatePresence>
          {enableScheduling && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  {/* Start Date & Time */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Start</Label>
                    <div className="flex gap-2">
                      <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            id="start-date-picker"
                            className="w-[140px] justify-between font-normal"
                          >
                            {startDate ? startDate.toLocaleDateString() : "Select date"}
                            <ChevronDownIcon className="size-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={startDate}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                              setStartDate(date);
                              setStartDateOpen(false);
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      <Input
                        type="time"
                        id="start-time-picker"
                        step="1"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-[120px] bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                      />
                    </div>
                  </div>

                  {/* End Date & Time */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">End</Label>
                    <div className="flex gap-2">
                      <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            id="end-date-picker"
                            className="w-[140px] justify-between font-normal"
                          >
                            {endDate ? endDate.toLocaleDateString() : "Select date"}
                            <ChevronDownIcon className="size-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={endDate}
                            captionLayout="dropdown"
                            onSelect={(date) => {
                              setEndDate(date);
                              setEndDateOpen(false);
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      <Input
                        type="time"
                        id="end-time-picker"
                        step="1"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-[120px] bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Label htmlFor="enable-scheduling" className="flex-1">
              Schedule availability
            </Label>
            <Switch
              id="enable-scheduling"
              checked={enableScheduling}
              onCheckedChange={setEnableScheduling}
            />
          </div>
        </CardFooter>
      </Card>

      {/* Step 3: Additional Restrictions (Optional/Advanced) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="size-5" />
            <CardTitle>Additional Restrictions</CardTitle>
          </div>
          <CardDescription>
            Optional security measures for sensitive tests
          </CardDescription>
        </CardHeader>
        <AnimatePresence>
          {restrictByIP && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter IP address (e.g., 192.168.1.1)"
                    value={newIp}
                    onChange={(e) => setNewIp(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddIp();
                      }
                    }}
                  />
                  <Button onClick={handleAddIp} variant="outline">
                    <Plus className="size-4" />
                    Add
                  </Button>
                </div>

                {ipWhitelist.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm">Allowed IP Addresses</Label>
                    <div className="flex flex-wrap gap-2">
                      {ipWhitelist.map((ip) => (
                        <Badge key={ip} variant="secondary" className="gap-1">
                          {ip}
                          <button
                            onClick={() => handleRemoveIp(ip)}
                            className="ml-1 hover:text-destructive"
                          >
                            <XCircle className="size-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <div className="flex-1">
              <Label htmlFor="restrict-ip">IP address restrictions</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Limit access to specific IP addresses
              </p>
            </div>
            <Switch
              id="restrict-ip"
              checked={restrictByIP}
              onCheckedChange={setRestrictByIP}
            />
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
