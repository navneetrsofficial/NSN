import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { playAudioEffect } from "@/lib/rewards";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — TaskNest" },
      {
        name: "description",
        content: "Productivity heatmap, task completion, focus time and XP growth for your TaskNest account.",
      },
      { property: "og:title", content: "Analytics — TaskNest" },
      { property: "og:description", content: "A SaaS-style view of your productivity." },
    ],
  }),
  component: AnalyticsPage,
});

type TimeRange = "weekly" | "monthly" | "yearly";

const DATASETS: Record<
  TimeRange,
  {
    focusTotal: string;
    focusSubtitle: string;
    focusData: { label: string; mins: number }[];
    xpData: { label: string; xp: number }[];
    completionData: { name: string; value: number; fill: string }[];
    tasksCompleted: number;
    heatMultiplier: number;
  }
> = {
  weekly: {
    focusTotal: "6h 45m",
    focusSubtitle: "Total this week (405 mins)",
    focusData: [
      { label: "Mon", mins: 45 },
      { label: "Tue", mins: 90 },
      { label: "Wed", mins: 25 },
      { label: "Thu", mins: 120 },
      { label: "Fri", mins: 75 },
      { label: "Sat", mins: 135 },
      { label: "Sun", mins: 15 },
    ],
    xpData: [
      { label: "Mon", xp: 120 },
      { label: "Tue", xp: 260 },
      { label: "Wed", xp: 340 },
      { label: "Thu", xp: 520 },
      { label: "Fri", xp: 610 },
      { label: "Sat", xp: 810 },
      { label: "Sun", xp: 950 },
    ],
    completionData: [
      { name: "Completed", value: 78, fill: "var(--jade)" },
      { name: "Pending", value: 14, fill: "var(--gold)" },
      { name: "Overdue", value: 8, fill: "var(--ember)" },
    ],
    tasksCompleted: 24,
    heatMultiplier: 1,
  },
  monthly: {
    focusTotal: "32h 15m",
    focusSubtitle: "Total this month (1,935 mins)",
    focusData: [
      { label: "Week 1", mins: 420 },
      { label: "Week 2", mins: 510 },
      { label: "Week 3", mins: 380 },
      { label: "Week 4", mins: 625 },
    ],
    xpData: [
      { label: "W1", xp: 680 },
      { label: "W2", xp: 1420 },
      { label: "W3", xp: 2150 },
      { label: "W4", xp: 3200 },
    ],
    completionData: [
      { name: "Completed", value: 86, fill: "var(--jade)" },
      { name: "Pending", value: 10, fill: "var(--gold)" },
      { name: "Overdue", value: 4, fill: "var(--ember)" },
    ],
    tasksCompleted: 112,
    heatMultiplier: 1.8,
  },
  yearly: {
    focusTotal: "284h 50m",
    focusSubtitle: "Total this year (17,090 mins)",
    focusData: [
      { label: "Q1", mins: 3800 },
      { label: "Q2", mins: 4600 },
      { label: "Q3", mins: 4200 },
      { label: "Q4", mins: 4490 },
    ],
    xpData: [
      { label: "Q1", xp: 4800 },
      { label: "Q2", xp: 10200 },
      { label: "Q3", xp: 16400 },
      { label: "Q4", xp: 24800 },
    ],
    completionData: [
      { name: "Completed", value: 92, fill: "var(--jade)" },
      { name: "Pending", value: 6, fill: "var(--gold)" },
      { name: "Overdue", value: 2, fill: "var(--ember)" },
    ],
    tasksCompleted: 780,
    heatMultiplier: 2.5,
  },
};

const heat = Array.from({ length: 7 * 8 }, (_, i) => (i * 37) % 5);

function AnalyticsPage() {
  const [range, setRange] = useState<TimeRange>("weekly");
  const current = DATASETS[range];

  const handleTabChange = (val: string) => {
    setRange(val as TimeRange);
    playAudioEffect("click");
  };

  return (
    <AppShell>
      <PageHeader
        title="Analytics & Productivity"
        subtitle="How your deliberate focus and consistent quest execution compounds over time."
        action={
          <Tabs value={range} onValueChange={handleTabChange}>
            <TabsList className="bg-surface border border-border">
              <TabsTrigger value="weekly" className="cursor-pointer text-xs">
                Weekly
              </TabsTrigger>
              <TabsTrigger value="monthly" className="cursor-pointer text-xs">
                Monthly
              </TabsTrigger>
              <TabsTrigger value="yearly" className="cursor-pointer text-xs">
                Yearly
              </TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
        {/* Heatmap */}
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Productivity Heatmap</h2>
            <span className="text-[10px] text-gold font-medium uppercase tracking-wider">
              {range}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-8 gap-1.5">
            {heat.map((level, i) => {
              const adjusted = Math.min(4, Math.floor(level * (range === "yearly" ? 1.4 : range === "monthly" ? 1.2 : 1)));
              return (
                <span
                  key={i}
                  className="aspect-square rounded-[3px] bg-gold transition-all duration-300"
                  style={{ opacity: 0.12 + adjusted * 0.22 }}
                  title={`Activity intensity: ${adjusted + 1}/5`}
                />
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            {range === "weekly" ? "Last 8 weeks of activity" : range === "monthly" ? "Month-over-month density" : "Full year cadence"}
          </p>
        </div>

        {/* Task Completion Pie */}
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Task Completion</h2>
            <span className="text-xs font-bold text-jade">{current.tasksCompleted} Done</span>
          </div>
          <div className="mt-2 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={current.completionData}
                  dataKey="value"
                  innerRadius={44}
                  outerRadius={64}
                  strokeWidth={0}
                  animationDuration={600}
                >
                  {current.completionData.map((slice) => (
                    <Cell key={slice.name} fill={slice.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1 text-[11px] text-muted-foreground">
            {current.completionData.map((s) => (
              <li key={s.name} className="flex justify-between">
                <span>{s.name}</span>
                <span className="text-foreground font-medium">{s.value}%</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Focus Time Bar Chart */}
        <div className="panel p-5">
          <h2 className="text-base font-semibold text-foreground">Focus Time</h2>
          <div className="mt-1 font-display text-2xl font-bold text-foreground">
            {current.focusTotal}
          </div>
          <p className="text-[11px] text-muted-foreground">{current.focusSubtitle}</p>
          <div className="mt-3 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={current.focusData}>
                <XAxis
                  dataKey="label"
                  stroke="var(--muted-foreground)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(val: unknown) => [`${val} mins`, "Focus"]}
                />
                <Bar dataKey="mins" fill="var(--violet-arcane)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* XP Growth Line Chart */}
        <div className="panel p-5">
          <h2 className="text-base font-semibold text-foreground">XP Progression</h2>
          <div className="mt-1 font-display text-2xl font-bold text-gold">
            +{current.xpData[current.xpData.length - 1]?.xp ?? 0} XP
          </div>
          <p className="text-[11px] text-muted-foreground">Compounded experience gains</p>
          <div className="mt-3 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={current.xpData}>
                <XAxis
                  dataKey="label"
                  stroke="var(--muted-foreground)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(val: unknown) => [`${val} XP`, "Experience"]}
                />
                <Line
                  type="monotone"
                  dataKey="xp"
                  stroke="var(--gold)"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: "var(--gold)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
