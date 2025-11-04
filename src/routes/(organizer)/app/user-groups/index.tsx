import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, Users, Trash2 } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute('/(organizer)/app/user-groups/')({
  component: RouteComponent,
})

type UserGroup = {
  id: string;
  name: string;
  description: string;
  members: string[];
  createdAt: string;
};

function RouteComponent() {
  // Mock data (will be replaced with Convex)
  const [groups, setGroups] = useState<UserGroup[]>([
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
  ]);

  const handleDeleteGroup = (id: string) => {
    setGroups(groups.filter(g => g.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">User Groups</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage reusable groups for your tests
          </p>
        </div>

        <Link to="/app/user-groups/create">
          <Button>
            <Plus className="size-4" />
            Create Group
          </Button>
        </Link>
      </div>

      {/* Groups List */}
      {groups.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <Link key={group.id} to="/app/user-groups/$id" params={{ id: group.id }}>
              <Card className="cursor-pointer hover:border-primary/50 transition-colors h-full">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">{group.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {group.description || "No description"}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDeleteGroup(group.id);
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="size-4 text-muted-foreground" />
                    <span className="font-medium">{group.members.length}</span>
                    <span className="text-muted-foreground">
                      member{group.members.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-12 text-center">
          <Users className="size-12 text-muted-foreground mb-4 opacity-50" />
          <h2 className="text-lg font-medium">No groups yet</h2>
          <p className="text-muted-foreground mt-2 max-w-sm">
            Create your first user group to organize participants for your tests
          </p>
          <Link to="/app/user-groups/create">
            <Button className="mt-4">
              <Plus className="size-4" />
              Create Your First Group
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}
