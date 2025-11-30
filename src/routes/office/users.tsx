import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import type { Id } from "@convex/_generated/dataModel";
import { toast } from "sonner";

export const Route = createFileRoute("/office/users")({
  component: UsersPage,
});

function TableRowSkeleton() {
  return (
    <TableRow className="animate-pulse">
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-muted" />
          <div>
            <div className="h-4 w-32 bg-muted rounded mb-1" />
            <div className="h-3 w-40 bg-muted rounded" />
          </div>
        </div>
      </TableCell>
      <TableCell className="text-center"><div className="h-4 w-8 bg-muted rounded mx-auto" /></TableCell>
      <TableCell className="text-center"><div className="h-4 w-8 bg-muted rounded mx-auto" /></TableCell>
      <TableCell><div className="h-4 w-24 bg-muted rounded" /></TableCell>
      <TableCell><div className="h-8 w-8 bg-muted rounded" /></TableCell>
    </TableRow>
  );
}

function UsersPage() {
  const [search, setSearch] = useState("");

  const usersData = useQuery(api.office.users.listUsers, {
    search: search || undefined,
    limit: 50,
  });

  const userStats = useQuery(api.office.users.getUserStats);
  const deleteUser = useMutation(api.office.users.deleteUser);

  const handleDelete = async (userId: Id<"users">, userName: string) => {
    if (!confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await deleteUser({ userId });
      toast.success("User deleted");
    } catch {
      toast.error("Failed to delete user");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage all users on the platform
          {usersData && <span className="ml-1">({usersData.total} total)</span>}
        </p>
      </div>

      {/* Stats Cards */}
      {userStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">Total Users</p>
            <p className="text-2xl font-semibold mt-1">{userStats.total.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">Verified</p>
            <p className="text-2xl font-semibold mt-1">{userStats.verified.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">With Organizations</p>
            <p className="text-2xl font-semibold mt-1">{userStats.withOrganizations.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-2xl border border-border/50 bg-card">
            <p className="text-xs text-muted-foreground font-medium">New This Month</p>
            <p className="text-2xl font-semibold mt-1">{userStats.newThisMonth.toLocaleString()}</p>
          </div>
        </div>
      )}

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
              <TableHead className="text-center">Test Attempts</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {usersData ? (
              usersData.users.length > 0 ? (
                usersData.users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={user.image || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {user.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{user.name}</p>
                            {user.isVerified && (
                              <CheckCircleIcon className="w-4 h-4 text-green-500 shrink-0" weight="fill" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {user.organizations > 0 ? (
                        <Badge variant="secondary">{user.organizations}</Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {user.testAttempts > 0 ? (
                        <span>{user.testAttempts}</span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {user.created}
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
                            className="text-red-500"
                            onClick={() => handleDelete(user.id, user.name)}
                          >
                            <TrashIcon className="w-4 h-4 mr-2" />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No users found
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
