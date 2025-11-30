import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { DotsThreeIcon } from "@phosphor-icons/react/dist/csr/DotsThree";
import { TrashIcon } from "@phosphor-icons/react/dist/csr/Trash";
import { PencilIcon } from "@phosphor-icons/react/dist/csr/Pencil";
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";

export const Route = createFileRoute("/office/organizations")({
  component: OrganizationsPage,
});

// Mock data
const organizations = [
  { id: "1", name: "Acme Corporation", owner: "john@acme.com", plan: "Pro", members: 12, tests: 45, created: "Jan 15, 2024" },
  { id: "2", name: "TechStart Inc", owner: "sarah@techstart.io", plan: "Free", members: 3, tests: 8, created: "Jan 18, 2024" },
  { id: "3", name: "EduLearn Academy", owner: "mike@edulearn.com", plan: "Max", members: 45, tests: 234, created: "Dec 10, 2023" },
  { id: "4", name: "HealthPlus Medical", owner: "lisa@healthplus.org", plan: "Pro", members: 8, tests: 23, created: "Feb 1, 2024" },
  { id: "5", name: "StartupXYZ", owner: "tom@startupxyz.co", plan: "Free", members: 2, tests: 5, created: "Feb 5, 2024" },
  { id: "6", name: "Global Finance Ltd", owner: "amy@globalfinance.com", plan: "Enterprise", members: 120, tests: 567, created: "Oct 20, 2023" },
  { id: "7", name: "Creative Agency", owner: "dan@creativeagency.io", plan: "Pro", members: 15, tests: 34, created: "Jan 25, 2024" },
  { id: "8", name: "Data Solutions", owner: "kim@datasolutions.co", plan: "Free", members: 4, tests: 12, created: "Feb 8, 2024" },
  { id: "9", name: "Smart Education", owner: "rob@smartedu.org", plan: "Max", members: 67, tests: 189, created: "Nov 15, 2023" },
  { id: "10", name: "Innovation Hub", owner: "jen@innovhub.com", plan: "Pro", members: 22, tests: 78, created: "Dec 28, 2023" },
];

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

function OrganizationsPage() {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");

  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch =
      org.name.toLowerCase().includes(search.toLowerCase()) ||
      org.owner.toLowerCase().includes(search.toLowerCase());
    const matchesPlan = planFilter === "all" || org.plan.toLowerCase() === planFilter;
    return matchesSearch && matchesPlan;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Organizations</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage all organizations on the platform
        </p>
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
            <Tabs value={planFilter} onValueChange={setPlanFilter}>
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
            {filteredOrgs.map((org) => (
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
                      <DropdownMenuItem>
                        <EyeIcon className="w-4 h-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <PencilIcon className="w-4 h-4 mr-2" />
                        Edit Plan
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-500">
                        <TrashIcon className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {filteredOrgs.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            No organizations found
          </div>
        )}
      </div>
    </div>
  );
}
