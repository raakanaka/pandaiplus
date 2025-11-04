import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Lock,
  Globe,
  Mail,
  Calendar,
  XCircle,
  Plus,
} from "lucide-react";
import { useState } from "react";

export default function AccessPage() {
  // State for UI controls (placeholder, no backend yet)
  const [requirePassword, setRequirePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [restrictByIP, setRestrictByIP] = useState(false);
  const [ipWhitelist, setIpWhitelist] = useState<string[]>([]);
  const [newIp, setNewIp] = useState("");
  const [restrictByEmail, setRestrictByEmail] = useState(false);
  const [emailDomains, setEmailDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [enableScheduling, setEnableScheduling] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleAddIp = () => {
    if (newIp && !ipWhitelist.includes(newIp)) {
      setIpWhitelist([...ipWhitelist, newIp]);
      setNewIp("");
    }
  };

  const handleRemoveIp = (ip: string) => {
    setIpWhitelist(ipWhitelist.filter((item) => item !== ip));
  };

  const handleAddDomain = () => {
    if (newDomain && !emailDomains.includes(newDomain)) {
      setEmailDomains([...emailDomains, newDomain]);
      setNewDomain("");
    }
  };

  const handleRemoveDomain = (domain: string) => {
    setEmailDomains(emailDomains.filter((item) => item !== domain));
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

      {/* Password Protection */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="size-5" />
            <CardTitle>Password Protection</CardTitle>
          </div>
          <CardDescription>
            Require a password to access this test
          </CardDescription>
        </CardHeader>
        {requirePassword && (
          <CardContent className="space-y-2">
            <Label htmlFor="password">Test Password</Label>
            <Input
              id="password"
              type="text"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Participants will need to enter this password before starting
              the test
            </p>
          </CardContent>
        )}
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Label htmlFor="require-password" className="flex-1">
              Enable password protection
            </Label>
            <Switch
              id="require-password"
              checked={requirePassword}
              onCheckedChange={setRequirePassword}
            />
          </div>
        </CardFooter>
      </Card>

      {/* Scheduling */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="size-5" />
            <CardTitle>Test Scheduling</CardTitle>
          </div>
          <CardDescription>
            Set specific time windows when this test is available
          </CardDescription>
        </CardHeader>
        {enableScheduling && (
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
        )}
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Label htmlFor="enable-scheduling" className="flex-1">
              Enable scheduled availability
            </Label>
            <Switch
              id="enable-scheduling"
              checked={enableScheduling}
              onCheckedChange={setEnableScheduling}
            />
          </div>
        </CardFooter>
      </Card>

      {/* IP Whitelist */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="size-5" />
            <CardTitle>IP Address Restrictions</CardTitle>
          </div>
          <CardDescription>
            Limit access to specific IP addresses or ranges
          </CardDescription>
        </CardHeader>
        {restrictByIP && (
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
        )}
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Label htmlFor="restrict-ip" className="flex-1">
              Enable IP restrictions
            </Label>
            <Switch
              id="restrict-ip"
              checked={restrictByIP}
              onCheckedChange={setRestrictByIP}
            />
          </div>
        </CardFooter>
      </Card>

      {/* Email Domain Restrictions */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Mail className="size-5" />
            <CardTitle>Email Domain Restrictions</CardTitle>
          </div>
          <CardDescription>
            Only allow participants with specific email domains
          </CardDescription>
        </CardHeader>
        {restrictByEmail && (
          <CardContent className="space-y-4">
            <div className="flex gap-2">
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
              />
              <Button onClick={handleAddDomain} variant="outline">
                <Plus className="size-4" />
                Add
              </Button>
            </div>

            {emailDomains.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm">Allowed Domains</Label>
                <div className="flex flex-wrap gap-2">
                  {emailDomains.map((domain) => (
                    <Badge key={domain} variant="secondary" className="gap-1">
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
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Only users with email addresses from these domains can access
              the test
            </p>
          </CardContent>
        )}
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <Label htmlFor="restrict-email" className="flex-1">
              Enable email domain restrictions
            </Label>
            <Switch
              id="restrict-email"
              checked={restrictByEmail}
              onCheckedChange={setRestrictByEmail}
            />
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
