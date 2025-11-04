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
import { Calendar, XCircle, Plus, Users, Shield, Copy, Dices, Mail, Check, Clock, Trash2, Send } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function AccessPage() {
  // State for access controls
  const [accessType, setAccessType] = useState<"public" | "private">("private");
  const [requirePassword, setRequirePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [restrictByEmail, setRestrictByEmail] = useState(false);
  const [emailDomains, setEmailDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [enableScheduling, setEnableScheduling] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [restrictByIP, setRestrictByIP] = useState(false);
  const [ipWhitelist, setIpWhitelist] = useState<string[]>([]);
  const [newIp, setNewIp] = useState("");

  // Invitation state
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitations, setInvitations] = useState<Array<{
    id: string;
    email: string;
    status: "pending" | "accepted" | "expired";
    sentAt: string;
  }>>([
    { id: "1", email: "john@example.com", status: "pending", sentAt: "2024-11-04" },
    { id: "2", email: "jane@example.com", status: "accepted", sentAt: "2024-11-03" },
  ]);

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

  const handleSendInvitation = () => {
    if (inviteEmail && !invitations.find(inv => inv.email === inviteEmail)) {
      setInvitations([
        ...invitations,
        {
          id: Date.now().toString(),
          email: inviteEmail,
          status: "pending",
          sentAt: new Date().toISOString().split('T')[0],
        },
      ]);
      setInviteEmail("");
    }
  };

  const handleRemoveInvitation = (id: string) => {
    setInvitations(invitations.filter((inv) => inv.id !== id));
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "accepted":
        return "default";
      case "expired":
        return "destructive";
      default:
        return "outline";
    }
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
                  Private - Invitation only
                </Label>
                <p className="text-sm text-muted-foreground">
                  Only invited participants can access the test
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
                  Manage Invitations
                </p>

                {/* Invitation Form */}
                <div className="flex gap-2 mb-4">
                  <Input
                    type="email"
                    placeholder="Enter email address"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSendInvitation();
                      }
                    }}
                    className="w-xs"
                  />
                  <Button onClick={handleSendInvitation} variant="outline">
                    <Send className="size-4" />
                    Send Invite
                  </Button>
                </div>

                {/* Invitations List */}
                {invitations.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground mb-2">
                      Sent Invitations ({invitations.length})
                    </p>
                    {invitations.map((invitation) => (
                      <div
                        key={invitation.id}
                        className="flex items-center justify-between p-2 border rounded-md bg-background"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {invitation.status === "accepted" && (
                            <Check className="size-4 text-green-600" />
                          )}
                          {invitation.status === "pending" && (
                            <Clock className="size-4 text-yellow-600" />
                          )}
                          {invitation.status === "expired" && (
                            <XCircle className="size-4 text-red-600" />
                          )}
                          <div className="flex-1">
                            <p className="text-sm font-medium">{invitation.email}</p>
                            <p className="text-xs text-muted-foreground">
                              Sent {invitation.sentAt}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusBadgeVariant(invitation.status)}>
                            {invitation.status}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleRemoveInvitation(invitation.id)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground border border-dashed rounded-md">
                    <Mail className="size-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No invitations sent yet</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Step 2: When is it available */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="size-5" />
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">Start Date & Time</Label>
                    <Input
                      id="start-date"
                      type="datetime-local"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-date">End Date & Time</Label>
                    <Input
                      id="end-date"
                      type="datetime-local"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Test will only be accessible between these dates
                </p>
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
