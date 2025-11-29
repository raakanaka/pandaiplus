import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TargetIcon } from "@phosphor-icons/react/dist/csr/Target";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { UsersIcon } from "@phosphor-icons/react/dist/csr/Users";
import { TrophyIcon } from "@phosphor-icons/react/dist/csr/Trophy";
import { CaretUpIcon } from "@phosphor-icons/react/dist/csr/CaretUp";
import { ChartLineIcon } from "@phosphor-icons/react/dist/csr/ChartLine";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { TrendUpIcon } from "@phosphor-icons/react/dist/csr/TrendUp";
import { ClockIcon } from "@phosphor-icons/react/dist/csr/Clock";
import { DownloadIcon } from "@phosphor-icons/react/dist/csr/Download";
import { cn } from "@/lib/utils";

// Mock data
const mockParticipants = [
  { name: "Sarah Chen", email: "sarah@example.com", initials: "SC", status: "active", section: "Section 2", progress: "3/5", time: "18m", color: "bg-blue-500" },
  { name: "James Wilson", email: "james@example.com", initials: "JW", status: "completed", section: "-", progress: "5/5", time: "22m", color: "bg-green-500" },
  { name: "Emily Davis", email: "emily@example.com", initials: "ED", status: "active", section: "Section 1", progress: "2/5", time: "14m", color: "bg-purple-500" },
  { name: "Michael Brown", email: "michael@example.com", initials: "MB", status: "active", section: "Section 3", progress: "4/5", time: "25m", color: "bg-orange-500" },
];

// Grid data: participants with their answers (30 questions)
const mockQuestionGrid = [
  { name: "Sarah Chen", answers: ["correct", "correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct"] },
  { name: "James Wilson", answers: ["correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct"] },
  { name: "Emily Davis", answers: ["correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "wrong", "correct", "correct", "correct", "correct"] },
  { name: "Michael Brown", answers: ["wrong", "correct", "correct", "wrong", "correct", "wrong", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered", "unanswered"] },
  { name: "Lisa Anderson", answers: ["correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct", "correct", "correct", "wrong", "correct", "correct"] },
];

const mockActiveTests = [
  { name: "JavaScript Fundamentals", participants: 12, timeLeft: "45m left" },
  { name: "React Advanced Patterns", participants: 8, timeLeft: "1h 20m left" },
  { name: "System Design Basics", participants: 5, timeLeft: "30m left" },
];

export function HomePagePreview() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "monitor" | "results">("dashboard");

  return (
    <div className="relative mx-auto max-w-4xl">
      <div className="rounded-xl border border-border bg-background overflow-hidden">
        {/* Browser Chrome */}
        <div className="h-9 border-b border-border flex items-center px-4 gap-2 bg-muted/50">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
            <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
            <div className="w-3 h-3 rounded-full bg-[#28CA41]" />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="text-xs text-muted-foreground bg-background px-4 py-1 rounded-md border border-border">
              evaly.io/app
            </div>
          </div>
        </div>

        {/* App Header */}
        <div className="border-b border-border bg-background px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-xs font-bold text-primary-foreground">E</span>
              </div>
              <span className="font-semibold text-sm">Evaly</span>
            </div>
            <div className="flex items-center gap-2">
              {(["dashboard", "monitor", "results"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                    activeTab === tab
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  )}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 min-h-[320px] bg-muted/30">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Dashboard Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-medium">Dashboard</h2>
                    <p className="text-[10px] text-muted-foreground">Monitor your test performance</p>
                  </div>
                  <div className="text-[10px] px-2 py-1 rounded border border-border bg-background">Last 30 days</div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "Total Tests", value: "24", icon: TargetIcon, trend: "+12%" },
                    { label: "Active Tests", value: "3", icon: PlayIcon, trend: "+2" },
                    { label: "Participants", value: "1,248", icon: UsersIcon, trend: "+18%" },
                    { label: "Avg Score", value: "76%", icon: TrophyIcon, trend: "+5%" },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card className="bg-secondary border-none">
                        <CardHeader className="p-3 pb-1 flex flex-row items-center justify-between space-y-0">
                          <CardTitle className="text-[10px] font-medium text-muted-foreground">{stat.label}</CardTitle>
                          <stat.icon className="size-3 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                          <div className="text-lg font-bold">{stat.value}</div>
                          <div className="flex items-center gap-0.5 text-[9px] text-green-500">
                            <CaretUpIcon className="size-2" />
                            {stat.trend}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Active Tests */}
                <Card>
                  <CardHeader className="p-3 pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xs font-medium">Active Tests</CardTitle>
                      <span className="text-[10px] text-muted-foreground">3 running</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 pt-0 space-y-2">
                    {mockActiveTests.map((test, i) => (
                      <motion.div
                        key={test.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.05 }}
                        className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50"
                      >
                        <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{test.name}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {test.participants} in progress • {test.timeLeft}
                          </div>
                        </div>
                        <button className="text-[10px] px-2 py-1 rounded bg-background border border-border hover:bg-secondary transition-colors">
                          Monitor
                        </button>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === "monitor" && (
              <motion.div
                key="monitor"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Monitor Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-medium">Test Monitor</h2>
                    <p className="text-[10px] text-muted-foreground">JavaScript Fundamentals</p>
                  </div>
                  <button className="text-[10px] px-2 py-1 rounded border border-border bg-background">Export CSV</button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "In Progress", value: "8", icon: ChartLineIcon },
                    { label: "Completed", value: "4", icon: CheckCircleIcon },
                    { label: "Avg Progress", value: "68%", icon: TrendUpIcon },
                    { label: "Avg Time", value: "19m", icon: ClockIcon },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card className="bg-secondary border-none">
                        <CardHeader className="p-3 pb-1 flex flex-row items-center justify-between space-y-0">
                          <CardTitle className="text-[10px] font-medium text-muted-foreground">{stat.label}</CardTitle>
                          <stat.icon className="size-3 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                          <div className="text-lg font-bold">{stat.value}</div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Participants Table */}
                <Card>
                  <CardContent className="p-0">
                    <div className="grid grid-cols-[1fr,80px,80px,60px,50px] gap-2 px-3 py-2 bg-secondary text-[10px] font-medium text-muted-foreground border-b border-border">
                      <span>Participant</span>
                      <span>Status</span>
                      <span>Section</span>
                      <span>Progress</span>
                      <span>Time</span>
                    </div>
                    {mockParticipants.map((p, i) => (
                      <motion.div
                        key={p.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + i * 0.05 }}
                        className="grid grid-cols-[1fr,80px,80px,60px,50px] gap-2 px-3 py-2 border-b border-border/50 items-center hover:bg-secondary/30 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[9px] text-white font-medium", p.color)}>
                              {p.initials}
                            </div>
                            {p.status === "active" && (
                              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-blue-500 border-2 border-background" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">{p.name}</div>
                            <div className="text-[9px] text-muted-foreground truncate">{p.email}</div>
                          </div>
                        </div>
                        <div>
                          <Badge variant={p.status === "completed" ? "success" : "secondary"} className="text-[9px] px-1.5 py-0">
                            {p.status === "completed" ? "Completed" : "In Progress"}
                          </Badge>
                        </div>
                        <span className="text-[10px]">{p.section}</span>
                        <span className="text-[10px]">{p.progress}</span>
                        <span className="text-[10px] text-muted-foreground">{p.time}</span>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === "results" && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Results Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-medium">Test Results</h2>
                    <p className="text-[10px] text-muted-foreground">JavaScript Fundamentals</p>
                  </div>
                  <div className="text-[10px] px-2.5 py-1.5 rounded border border-border bg-background flex items-center gap-1.5">
                    <DownloadIcon className="size-3" />
                    Export
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: "Total Participants", value: "86", icon: UsersIcon, sub: "72 completed" },
                    { label: "Average Score", value: "78%", icon: TrophyIcon, sub: "Median: 82%" },
                    { label: "Completion Rate", value: "84%", icon: TargetIcon, sub: "72 of 86" },
                    { label: "Average Time", value: "16m", icon: ClockIcon, sub: "Per participant" },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card className="bg-secondary border-none">
                        <CardHeader className="p-3 pb-1 flex flex-row items-center justify-between space-y-0">
                          <CardTitle className="text-[10px] font-medium text-muted-foreground">{stat.label}</CardTitle>
                          <stat.icon className="size-3 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                          <div className="text-lg font-bold">{stat.value}</div>
                          <div className="text-[9px] text-muted-foreground">{stat.sub}</div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Question Progress Card */}
                <Card>
                  <CardHeader className="p-3 pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xs font-medium">Question Progress</CardTitle>
                      <div className="flex items-center gap-3 text-[9px] text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded border bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800" />
                          Correct
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded border bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800" />
                          Wrong
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded border bg-secondary border-secondary" />
                          Unanswered
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 pt-0">
                    {/* Column headers (Questions) */}
                    <div className="flex gap-1 mb-1 ml-[104px]">
                      {Array.from({ length: 30 }, (_, i) => (
                        <div key={i} className="w-5 text-center text-[8px] text-muted-foreground">
                          {i + 1}
                        </div>
                      ))}
                    </div>

                    {/* Grid rows */}
                    <div className="space-y-1">
                      {mockQuestionGrid.map((participant, rowIndex) => (
                        <motion.div
                          key={participant.name}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 + rowIndex * 0.05 }}
                          className="flex items-center gap-1"
                        >
                          {/* Participant name */}
                          <div className="w-24 text-[10px] text-foreground truncate text-right pr-2">
                            {participant.name}
                          </div>

                          {/* Grid cells */}
                          {participant.answers.map((status, colIndex) => (
                            <motion.div
                              key={colIndex}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 0.15 + rowIndex * 0.02 + colIndex * 0.005 }}
                              className={cn(
                                "w-5 h-5 rounded border",
                                status === "correct" && "bg-green-100 border-green-300 dark:bg-green-950 dark:border-green-800",
                                status === "wrong" && "bg-red-100 border-red-300 dark:bg-red-950 dark:border-red-800",
                                status === "unanswered" && "bg-secondary border-secondary"
                              )}
                            />
                          ))}
                        </motion.div>
                      ))}
                    </div>

                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
