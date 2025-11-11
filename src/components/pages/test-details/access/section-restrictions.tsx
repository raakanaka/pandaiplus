import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { XCircleIcon } from "@phosphor-icons/react/dist/csr/XCircle";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";

type RestrictionsSectionProps = {
  testId: string;
  initialDomains: string[];
  initialIPs: string[];
  visible: boolean;
};

export function RestrictionsSection({
  testId,
  initialDomains,
  initialIPs,
  visible,
}: RestrictionsSectionProps) {
  const [emailEnabled, setEmailEnabled] = useState(initialDomains.length > 0);
  const [domains, setDomains] = useState(initialDomains);
  const [domainInput, setDomainInput] = useState("");
  const [ipEnabled, setIpEnabled] = useState(initialIPs.length > 0);
  const [ips, setIps] = useState(initialIPs);
  const [ipInput, setIpInput] = useState("");

  const updateAccessSettings = useMutation(api.organizer.testAccess.updateAccessSettings);

  useEffect(() => {
    setEmailEnabled(initialDomains.length > 0);
    setDomains(initialDomains);
    setIpEnabled(initialIPs.length > 0);
    setIps(initialIPs);
  }, [initialDomains, initialIPs]);

  const handleAddDomain = async () => {
    const domain = domainInput.trim();
    if (!domain || domains.includes(domain)) return;
    const updated = [...domains, domain];
    setDomains(updated);
    setDomainInput("");
    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        allowedEmailDomains: updated,
      });
      toast.success("Domain added");
    } catch (error) {
      toast.error("Failed to add domain");
      setDomains(domains);
    }
  };

  const handleRemoveDomain = async (domain: string) => {
    const updated = domains.filter((d) => d !== domain);
    setDomains(updated);
    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        allowedEmailDomains: updated,
      });
      toast.success("Domain removed");
    } catch (error) {
      toast.error("Failed to remove domain");
      setDomains(domains);
    }
  };

  const handleAddIP = async () => {
    const ip = ipInput.trim();
    if (!ip || ips.includes(ip)) return;
    // Validate IP format
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(ip)) {
      toast.error("Invalid IP address format");
      return;
    }
    const updated = [...ips, ip];
    setIps(updated);
    setIpInput("");
    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        allowedIpAddresses: updated,
      });
      toast.success("IP added");
    } catch (error) {
      toast.error("Failed to add IP");
      setIps(ips);
    }
  };

  const handleRemoveIP = async (ip: string) => {
    const updated = ips.filter((i) => i !== ip);
    setIps(updated);
    try {
      await updateAccessSettings({
        testId: testId as Id<"test">,
        allowedIpAddresses: updated,
      });
      toast.success("IP removed");
    } catch (error) {
      toast.error("Failed to remove IP");
      setIps(ips);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="mx-6 mb-4 space-y-4">
            {/* Email Domain Restriction */}
            <div className="border p-4 border-dashed rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="restrict-email">Restrict by email domain</Label>
                <Switch
                  id="restrict-email"
                  checked={emailEnabled}
                  onCheckedChange={setEmailEnabled}
                />
              </div>
              <AnimatePresence>
                {emailEnabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="domain">Allowed email domains</Label>
                      <div className="flex gap-2">
                        <Input
                          id="domain"
                          placeholder="e.g., company.com"
                          value={domainInput}
                          onChange={(e) => setDomainInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddDomain();
                            }
                          }}
                        />
                        <Button type="button" onClick={handleAddDomain} disabled={!domainInput.trim()}>
                          <PlusIcon className="size-4" />
                          Add
                        </Button>
                      </div>
                    </div>
                    {domains.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {domains.map((domain) => (
                          <Badge key={domain} variant="secondary" className="gap-1">
                            {domain}
                            <button
                              type="button"
                              onClick={() => handleRemoveDomain(domain)}
                              className="ml-1 hover:text-destructive"
                            >
                              <XCircleIcon className="size-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* IP Restriction */}
            <div className="border p-4 border-dashed rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="restrict-ip">Restrict by IP address</Label>
                <Switch id="restrict-ip" checked={ipEnabled} onCheckedChange={setIpEnabled} />
              </div>
              <AnimatePresence>
                {ipEnabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="ip">Allowed IP addresses</Label>
                      <div className="flex gap-2">
                        <Input
                          id="ip"
                          placeholder="e.g., 192.168.1.1"
                          value={ipInput}
                          onChange={(e) => setIpInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddIP();
                            }
                          }}
                        />
                        <Button type="button" onClick={handleAddIP} disabled={!ipInput.trim()}>
                          <PlusIcon className="size-4" />
                          Add
                        </Button>
                      </div>
                    </div>
                    {ips.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {ips.map((ip) => (
                          <Badge key={ip} variant="secondary" className="gap-1">
                            {ip}
                            <button
                              type="button"
                              onClick={() => handleRemoveIP(ip)}
                              className="ml-1 hover:text-destructive"
                            >
                              <XCircleIcon className="size-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
