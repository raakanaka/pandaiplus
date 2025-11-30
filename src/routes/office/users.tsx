import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { EyeIcon } from "@phosphor-icons/react/dist/csr/Eye";
import { EnvelopeIcon } from "@phosphor-icons/react/dist/csr/Envelope";

export const Route = createFileRoute("/office/users")({
  component: UsersPage,
});

// Mock data
const users = [
  { id: "1", name: "John Smith", email: "john@acme.com", image: null, orgs: 2, created: "Jan 15, 2024", lastActive: "2 hours ago" },
  { id: "2", name: "Sarah Connor", email: "sarah@techstart.io", image: null, orgs: 1, created: "Jan 18, 2024", lastActive: "5 mins ago" },
  { id: "3", name: "Mike Johnson", email: "mike@edulearn.com", image: null, orgs: 3, created: "Dec 10, 2023", lastActive: "1 day ago" },
  { id: "4", name: "Lisa Park", email: "lisa@healthplus.org", image: null, orgs: 1, created: "Feb 1, 2024", lastActive: "3 hours ago" },
  { id: "5", name: "Tom Wilson", email: "tom@startupxyz.co", image: null, orgs: 1, created: "Feb 5, 2024", lastActive: "Just now" },
  { id: "6", name: "Amy Chen", email: "amy@globalfinance.com", image: null, orgs: 4, created: "Oct 20, 2023", lastActive: "1 hour ago" },
  { id: "7", name: "Dan Brown", email: "dan@creativeagency.io", image: null, orgs: 2, created: "Jan 25, 2024", lastActive: "30 mins ago" },
  { id: "8", name: "Kim Lee", email: "kim@datasolutions.co", image: null, orgs: 1, created: "Feb 8, 2024", lastActive: "2 days ago" },
  { id: "9", name: "Robert Taylor", email: "rob@smartedu.org", image: null, orgs: 2, created: "Nov 15, 2023", lastActive: "4 hours ago" },
  { id: "10", name: "Jennifer White", email: "jen@innovhub.com", image: null, orgs: 3, created: "Dec 28, 2023", lastActive: "15 mins ago" },
  { id: "11", name: "David Martinez", email: "david@testcorp.com", image: null, orgs: 1, created: "Feb 10, 2024", lastActive: "Just now" },
  { id: "12", name: "Emily Davis", email: "emily@learnfast.edu", image: null, orgs: 2, created: "Jan 30, 2024", lastActive: "6 hours ago" },
];

function UsersPage() {
  const [search, setSearch] = useState("");

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage all users on the platform
        </p>
      </div>

      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <div className="relative w-full sm:w-80">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead className="text-center">Organizations</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.image || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">{user.orgs}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {user.created}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {user.lastActive}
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
                        <EnvelopeIcon className="w-4 h-4 mr-2" />
                        Send Email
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

        {filteredUsers.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            No users found
          </div>
        )}
      </div>
    </div>
  );
}
