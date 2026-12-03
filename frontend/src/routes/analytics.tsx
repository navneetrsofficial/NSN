import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock, Flame, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
} from "recharts";

import { AppShell, PageHeader, StatCard } from "@/components/nsn/AppShell";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  buildLocalAnalyticsFallback,
  fetchAnalyticsSummary,
  type AnalyticsRange,
  type AnalyticsSummary,
} from "@/lib/activity-store";
import { DEFAULT_USER, getCurrentUser } from "@/lib/auth-store";
import { getAllQuests } from "@/lib/quest-store";
import { playAudioEffect } from "@/lib/rewards";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — TaskNest" },
      {
        name: "description",
        content:
          "Productivity heatmap, task completion, focus time and XP growth for your TaskNest account.",
      },
      { property: "og:title", content: "Analytics — TaskNest" },
      {
        property: "og:description",
        content: "Live per-user analytics for your TaskNest quests, focus sessions, and XP.",
      },
    ],
  }),
  component: AnalyticsPage,
});

function formatDuration(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs === 0) return `${rem}m`;
  return `${hrs}h ${rem}m`;
}

function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>("weekly");
  const [summary, setSummary] = useState<AnalyticsSummary>(() =>
    buildLocalAnalyticsFallback("weekly", [], DEFAULT_USER)
  );
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(async (selectedRange: AnalyticsRange) => {
    const currentUser = getCurrentUser();
    const localQuests = getAllQuests();
    const fallback = buildLocalAnalyticsFallback(selectedRange, localQuests, currentUser);

    const remote = await fetchAnalyticsSummary(selectedRange);
    if (remote) {
      const localDone = localQuests.filter((q) => q.done).length;
      const localPending = localQuests.filter((q) => !q.done).length;
      setSummary({
        ...remote,
        task_counts: {
          completed: Math.max(remote.task_counts.completed, localDone),
          pending: Math.max(remote.task_counts.pending, localPending),
          overdue: remote.task_counts.overdue,
        },
        highlights: {
          ...remote.highlights,
          level: Math.max(remote.highlights.level, currentUser.level || 1),
          current_streak: Math.max(remote.highlights.current_streak, currentUser.streak || 0),
          longest_streak: Math.max(remote.highlights.longest_streak, currentUser.longestStreak || 0),
        },
      });
    } else {
      setSummary(fallback);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadSummary(range);
    const handleRefresh = () => {
      void loadSummary(range);
    };
    window.addEventListener("nsn_analytics_updated", handleRefresh);
    window.addEventListener("nsn_tasks_updated", handleRefresh);
    window.addEventListener("nsn_user_updated", handleRefresh);
    return () => {
      window.removeEventListener("nsn_analytics_updated", handleRefresh);
      window.removeEventListener("nsn_tasks_updated", handleRefresh);
      window.removeEventListener("nsn_user_updated", handleRefresh);
    };
  }, [range, loadSummary]);

  const handleTabChange = (val: string) => {
    setRange(val as AnalyticsRange);
    setLoading(true);
    playAudioEffect("click");
  };

  const { completed, pending, overdue } = summary.task_counts;
  const totalTasks = completed + pending + overdue;
  const pct = (count: number) => (totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0);

  const completionSlices = [
    { name: "Completed", count: completed, pct: pct(completed), fill: "var(--jade)" },
    { name: "Pending", count: pending, pct: pct(pending), fill: "var(--gold)" },
    { name: "Overdue", count: overdue, pct: pct(overdue), fill: "var(--ember)" },
  ];

  const pieData =
    totalTasks > 0
      ? completionSlices.map((s) => ({ name: s.name, value: s.count, fill: s.fill }))
      : [{ name: "No tasks yet", value: 1, fill: "var(--surface-2)" }];

  const hasAnyHeatmapActivity = summary.heatmap.some(
    (d) => d.tasks_completed > 0 || d.focus_minutes > 0 || d.xp_earned > 0
  );

  const rangeLabel =
    range === "weekly" ? "this week" : range === "monthly" ? "last 28 days" : "this year";

  return (
    <AppShell>
      <PageHeader
        title="Analytics & Productivity"
        subtitle="Live breakdown of your verified quests, focus sessions, and compounded XP."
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

      {/* Per-User KPI Highlights */}
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Focus Time"
          value={formatDuration(summary.total_focus_minutes)}
          hint={`${summary.highlights.focus_sessions} total focus sessions`}
          icon={Clock}
        />
        <StatCard
          label="Completed Tasks"
          value={`${completed}`}
          hint={`${pct(completed)}% completion rate (${pending} open)`}
          icon={CheckCircle2}
        />
        <StatCard
          label="XP Earned"
          value={`+${summary.total_xp_in_range}`}
          hint={`Lv. ${summary.highlights.level} · ${rangeLabel}`}
          icon={Sparkles}
        />
        <StatCard
          label="Current Streak"
          value={`${summary.highlights.current_streak}d`}
          hint={`Best: ${summary.highlights.longest_streak}d · ${summary.highlights.projects_count} projects`}
          icon={Flame}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
        {/* Heatmap */}
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Productivity Heatmap</h2>
            <span className="text-[10px] text-gold font-medium uppercase tracking-wider">
              {loading ? "Syncing" : range}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-8 gap-1.5">
            {summary.heatmap.map((cell) => {
              const hasActivity = cell.tasks_completed > 0 || cell.focus_minutes > 0;
              return (
                <span
                  key={cell.date}
                  className="aspect-square rounded-[3px] bg-gold transition-all duration-300"
                  style={{ opacity: hasActivity ? 0.25 + cell.level_intensity * 0.18 : 0.08 }}
                  title={`${cell.date}: ${cell.tasks_completed} tasks, ${cell.focus_minutes}m focus, +${cell.xp_earned} XP`}
                />
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            {hasAnyHeatmapActivity
              ? "Last 56 days of your verified activity"
              : "Complete quests or focus sessions to light up your 56-day heatmap."}
          </p>
        </div>

        {/* Task Completion Pie */}
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Task Completion</h2>
            <span className="text-xs font-bold text-jade">{completed} Done</span>
          </div>
          <div className="mt-2 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  innerRadius={44}
                  outerRadius={64}
                  strokeWidth={0}
                  animationDuration={500}
                >
                  {pieData.map((slice) => (
                    <Cell key={slice.name} fill={slice.fill} />
                  ))}
                </Pie>
                {totalTasks > 0 && (
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(val: unknown, name: unknown) => [`${val} tasks`, String(name)]}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1 text-[11px] text-muted-foreground">
            {completionSlices.map((s) => (
              <li key={s.name} className="flex justify-between">
                <span>{s.name}</span>
                <span className="text-foreground font-medium">
                  {s.count} ({s.pct}%)
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Focus Time Bar Chart */}
        <div className="panel p-5">
          <h2 className="text-base font-semibold text-foreground">Focus Time</h2>
          <div className="mt-1 font-display text-2xl font-bold text-foreground">
            {formatDuration(summary.total_focus_minutes)}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Total {rangeLabel} ({summary.total_focus_minutes} mins)
          </p>
          <div className="mt-3 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.focus_series}>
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
            +{summary.total_xp_in_range} XP
          </div>
          <p className="text-[11px] text-muted-foreground">
            Cumulative experience {rangeLabel}
          </p>
          <div className="mt-3 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary.xp_series}>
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
                  formatter={(val: unknown) => [`${val} XP`, "Cumulative XP"]}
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
