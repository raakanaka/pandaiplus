import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { 
  Users, 
  FileCheck, 
  Clock, 
  TrendingUp,
  Calendar,
  Activity,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from "lucide-react";

export const Route = createFileRoute("/(organizer)/app/")({
  component: RouteComponent,
  head: () => ({
    meta: [
      {
        title: "Dashboard | Evaly",
      },
      {
        name: "description",
        content: "Monitor your test performance and participant activity at a glance",
      },
    ],
  }),
});

function RouteComponent() {
  return (
    <div>
      <div className="flex flex-row items-start justify-between mb-6">
        <div>
          <h1 className="font-medium text-2xl">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Monitor your test performance and participant activity at a glance.
          </p>
        </div>
        <Link to="/app/tests">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Test
          </Button>
        </Link>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tests</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 inline-flex items-center">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                2 more than yesterday
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 inline-flex items-center">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                12% from last week
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87.3%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600 inline-flex items-center">
                <ArrowDownRight className="w-3 h-3 mr-1" />
                3% from last month
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Test Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24m</div>
            <p className="text-xs text-muted-foreground">
              Across all completed tests
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Activity */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Live updates from your active tests
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center">
                <Activity className="h-4 w-4 text-blue-500 mr-3" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    John Doe started "JavaScript Fundamentals"
                  </p>
                  <p className="text-sm text-muted-foreground">
                    2 minutes ago
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-3" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    Sarah Smith completed "React Basics" - Score: 92%
                  </p>
                  <p className="text-sm text-muted-foreground">
                    5 minutes ago
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <Activity className="h-4 w-4 text-blue-500 mr-3" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    Mike Johnson started "Data Structures"
                  </p>
                  <p className="text-sm text-muted-foreground">
                    12 minutes ago
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <AlertCircle className="h-4 w-4 text-yellow-500 mr-3" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    "Advanced Python" scheduled to start in 30 minutes
                  </p>
                  <p className="text-sm text-muted-foreground">
                    15 participants registered
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Performance */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Test Performance</CardTitle>
            <CardDescription>
              Top performing tests this week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <p className="text-sm font-medium">JavaScript Fundamentals</p>
                </div>
                <p className="text-sm text-muted-foreground">89 participants</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <p className="text-sm font-medium">React Basics</p>
                </div>
                <p className="text-sm text-muted-foreground">67 participants</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                  <p className="text-sm font-medium">Data Structures</p>
                </div>
                <p className="text-sm text-muted-foreground">45 participants</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full" />
                  <p className="text-sm font-medium">Python Advanced</p>
                </div>
                <p className="text-sm text-muted-foreground">38 participants</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tests */}
      <Card className="mt-4">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Tests</CardTitle>
            <CardDescription>
              Your most recently created or modified tests
            </CardDescription>
          </div>
          <Link to="/app/tests">
            <Button variant="ghost" size="sm">
              View all
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium">JavaScript Fundamentals</h3>
                  <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                    Active
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  89 participants • 92% completion rate • 25 questions
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link to="/app/tests">
                  <Button variant="ghost" size="sm">
                    View Results
                  </Button>
                </Link>
                <Link to="/app/tests">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium">React Basics</h3>
                  <span className="px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-700 rounded-full">
                    Scheduled
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Starts in 2 hours • 15 registered • 30 questions
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link to="/app/tests">
                  <Button variant="ghost" size="sm">
                    View Details
                  </Button>
                </Link>
                <Link to="/app/tests">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium">Data Structures</h3>
                  <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                    Draft
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Not published • Last edited 2 days ago • 20 questions
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link to="/app/tests">
                  <Button variant="ghost" size="sm">
                    Preview
                  </Button>
                </Link>
                <Link to="/app/tests">
                  <Button variant="outline" size="sm">
                    Continue Editing
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Schedule */}
      <div className="grid gap-4 md:grid-cols-2 mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Schedule</CardTitle>
            <CardDescription>
              Tests scheduled for the next 7 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Advanced Python</p>
                  <p className="text-xs text-muted-foreground">Today, 3:00 PM - 15 registered</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Database Design</p>
                  <p className="text-xs text-muted-foreground">Tomorrow, 10:00 AM - 8 registered</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Web Security Basics</p>
                  <p className="text-xs text-muted-foreground">Dec 18, 2:00 PM - 22 registered</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>
              Organization overview
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm">Total Tests Created</p>
                </div>
                <p className="text-sm font-bold">42</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm">Unique Participants</p>
                </div>
                <p className="text-sm font-bold">1,234</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm">Questions in Library</p>
                </div>
                <p className="text-sm font-bold">567</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm">Tests Completed Today</p>
                </div>
                <p className="text-sm font-bold">28</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
