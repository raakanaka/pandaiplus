import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { CrownIcon } from "@phosphor-icons/react/dist/csr/Crown";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";

export const Route = createFileRoute("/office/organizations")({
  component: OrganizationsPage,
});

function PlanBadge({ plan }: { plan: string }) {
  const config: Record<string, { variant: "default" | "secondary" | "outline"; className?: string }> = {
    Free: { variant: "secondary" },
    Pro: { variant: "default" },
    Max: { variant: "outline", className: "border-amber-500 text-amber-500" },
    Enterprise: { variant: "outline", className: "border-purple-500 text-purple-500" },
  };

  const { variant, className } = config[plan] || { variant: "secondary" as const };

  return <Badge variant={variant} className={className}>{plan}</Badge>;
}

function TableRowSkeleton() {
  return (
    <TableRow className="animate-pulse">
      <TableCell>
        <div>
          <div className="h-4 w-32 bg-muted rounded mb-1" />
          <div className="h-3 w-40 bg-muted rounded" />
        </div>
      </TableCell>
      <TableCell><div className="h-5 w-12 bg-muted rounded" /></TableCell>
      <TableCell className="text-center"><div className="h-4 w-8 bg-muted rounded mx-auto" /></TableCell>
      <TableCell className="text-center"><div className="h-4 w-8 bg-muted rounded mx-auto" /></TableCell>
      <TableCell><div className="h-4 w-24 bg-muted rounded" /></TableCell>
      <TableCell><div className="h-8 w-8 bg-muted rounded" /></TableCell>
    </TableRow>
  );
}

function OrganizationsPage() {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | "free" | "pro" | "max" | "enterprise">("all");

  const orgsData = useQuery(api.office.organizations.listOrganizations, {
    search: search || undefined,
    plan: planFilter,
    limit: 50,
  });

  const updatePlan = useMutation(api.office.organizations.updateOrganizationPlan);
  const deleteOrg = useMutation(api.office.organizations.deleteOrganization);

  const handleUpdatePlan = async (orgId: Id<"organization">, newPlan: "free" | "pro" | "max") => {
    try {
      await updatePlan({ organizationId: orgId, plan: newPlan });
      toast.success(`Plan updated to ${newPlan.charAt(0).toUpperCase() + newPlan.slice(1)}`);
    } catch {
      toast.error("Failed to update plan");
    }
  };

  const handleDelete = async (orgId: Id<"organization">, orgName: string) => {
    if (!confirm(`Are you sure you want to delete "${orgName}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await deleteOrg({ organizationId: orgId });
      toast.success("Organization deleted");
    } catch {
      toast.error("Failed to delete organization");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Organizations</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage all organizations on the platform
            {orgsData && <span className="ml-1">({orgsData.total} total)</span>}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search organizations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Tabs value={planFilter} onValueChange={(v) => setPlanFilter(v as typeof planFilter)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="free">Free</TabsTrigger>
                <TabsTrigger value="pro">Pro</TabsTrigger>
                <TabsTrigger value="max">Max</TabsTrigger>
                <TabsTrigger value="enterprise">Enterprise</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Organization</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead className="text-center">Members</TableHead>
              <TableHead className="text-center">Tests</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orgsData ? (
              orgsData.organizations.length > 0 ? (
                orgsData.organizations.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{org.name}</p>
                        <p className="text-xs text-muted-foreground">{org.owner}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <PlanBadge plan={org.plan} />
                    </TableCell>
                    <TableCell className="text-center">{org.members}</TableCell>
                    <TableCell className="text-center">{org.tests}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {org.created}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <DotsThreeIcon className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleUpdatePlan(org.id, "free")}
                            disabled={org.planRaw === "free"}
                          >
                            <CrownIcon className="w-4 h-4 mr-2" />
                            Set to Free
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleUpdatePlan(org.id, "pro")}
                            disabled={org.planRaw === "pro"}
                          >
                            <CrownIcon className="w-4 h-4 mr-2" />
                            Set to Pro
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleUpdatePlan(org.id, "max")}
                            disabled={org.planRaw === "max"}
                          >
                            <CrownIcon className="w-4 h-4 mr-2" />
                            Set to Max
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-500"
                            onClick={() => handleDelete(org.id, org.name)}
                          >
                            <TrashIcon className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No organizations found
                  </TableCell>
                </TableRow>
              )
            ) : (
              <>
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
                <TableRowSkeleton />
              </>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
