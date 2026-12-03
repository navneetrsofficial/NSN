import { createFileRoute, Link } from "@tanstack/react-router";
import { Coins, Gem, Trophy, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip } from "recharts";

import heroCastle from "@/assets/hero-castle.jpg";
import { AppShell, Meter, PageHeader, StatCard } from "@/components/nsn/AppShell";
import { StreakCountdownCard, VerifiedQuestList } from "@/components/nsn/QuestSystem";
import { DEFAULT_USER, getCurrentUser, getPetImage, type AuthUser } from "@/lib/auth-store";
import { buildLocalAnalyticsFallback, fetchAnalyticsSummary } from "@/lib/activity-store";
import { achievements, pet as defaultPet, tasks as seedTasks, type Task } from "@/lib/nsn-data";
import { getAllQuests } from "@/lib/quest-store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — TaskNest" },
      {
        name: "description",
        content: "Your level, gold, streak, today's quests and pet status at a glance.",
      },
      { property: "og:title", content: "Dashboard — TaskNest" },
      { property: "og:description", content: "A calm summary of your TaskNest progress." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [currentUser, setCurrentUser] = useState<AuthUser>(DEFAULT_USER);
  const [taskList, setTaskList] = useState<Task[]>(seedTasks);
  const [weeklySeries, setWeeklySeries] = useState<{ day: string; xp: number }[]>(() =>
    buildLocalAnalyticsFallback("weekly", [], DEFAULT_USER).xp_series.map((p) => ({
      day: p.label,
      xp: p.xp,
    }))
  );

  useEffect(() => {
    const syncDashboardData = async () => {
      const user = getCurrentUser();
      const quests = getAllQuests();
      setCurrentUser(user);
      setTaskList(quests);
      const summary = await fetchAnalyticsSummary("weekly");
      const source = summary || buildLocalAnalyticsFallback("weekly", quests, user);
      setWeeklySeries(source.xp_series.map((p) => ({ day: p.label, xp: p.xp })));
    };

    void syncDashboardData();
    const handleRefresh = () => {
      void syncDashboardData();
    };

    window.addEventListener("nsn_user_updated", handleRefresh);
    window.addEventListener("nsn_tasks_updated", handleRefresh);
    window.addEventListener("nsn_analytics_updated", handleRefresh);
    return () => {
      window.removeEventListener("nsn_user_updated", handleRefresh);
      window.removeEventListener("nsn_tasks_updated", handleRefresh);
      window.removeEventListener("nsn_analytics_updated", handleRefresh);
    };
  }, []);

  const petImg = getPetImage(currentUser.petSpecies);
  const completedCount = taskList.filter((t) => t.done).length;

  return (
    <AppShell>
      <PageHeader
        title={`Good Morning, ${currentUser.name.split(" ")[0]}`}
        subtitle="Real quests require real effort. Verify your work to earn XP, Gold, and daily streaks."
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Current Level"
              value={`${currentUser.level}`}
              hint={`${currentUser.xp} / ${currentUser.xpToNext} XP`}
              icon={Trophy}
            />
            <StatCard
              label="Gold"
              value={`${currentUser.gold}`}
              hint={`${currentUser.gems} Gems`}
              icon={Coins}
            />
            <StreakCountdownCard />
          </div>

          <div className="panel p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-display text-foreground">Today&apos;s Quests</h2>
                <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] text-gold border border-gold/30">
                  {completedCount}/{taskList.length} Verified
                </span>
              </div>
              <Link to="/tasks" className="text-xs text-gold hover:underline">
                View all quests &rarr;
              </Link>
            </div>

            <VerifiedQuestList quests={taskList.slice(0, 4)} compact />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="panel p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-display text-foreground">Weekly Progress</h2>
                <Link to="/analytics" className="text-[11px] text-gold hover:underline">
                  Full Analytics &rarr;
                </Link>
              </div>
              <div className="mt-4 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklySeries}>
                    <XAxis
                      dataKey="day"
                      stroke="var(--muted-foreground)"
                      fontSize={11}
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
                    />
                    <Bar dataKey="xp" fill="var(--gold)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel relative overflow-hidden p-6 flex flex-col justify-between">
              <img
                src={heroCastle}
                alt=""
                loading="lazy"
                width={1280}
                height={1600}
                className="absolute inset-0 size-full object-cover opacity-20"
              />
              <div className="relative z-10">
                <div className="text-[10px] uppercase tracking-[0.2em] text-gold font-medium">
                  Today&apos;s creed
                </div>
                <p className="mt-4 font-display text-2xl leading-relaxed text-foreground">
                  “Discipline today,
                  <br />
                  freedom tomorrow.”
                </p>
              </div>
              <div className="relative z-10 mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                <Sparkles className="size-3.5 text-gold" />
                <span>The Realm remembers every genuine effort.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Dynamic Selected Pet & Achievements */}
        <div className="space-y-5">
          <div className="panel p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Your Pet
                </div>
                <h2 className="mt-1 font-display text-lg text-foreground capitalize">
                  {currentUser.petName || defaultPet.name}
                </h2>
                <div className="text-[11px] text-muted-foreground">
                  Lv. {defaultPet.level} · {defaultPet.petXp}/{defaultPet.petXpToNext} Pet XP
                </div>
              </div>
              <div className="size-20 overflow-hidden rounded-xl bg-surface-2 p-1 border border-border/60">
                <img
                  src={petImg}
                  alt={currentUser.petName}
                  className="size-full object-contain"
                />
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <Meter label="Health" value={defaultPet.health} tone="jade" />
              <Meter label="Happiness" value={defaultPet.happiness} tone="gold" />
              <Meter label="Hunger" value={defaultPet.hunger} tone="ember" />
            </div>
            <Link
              to="/pet"
              className="mt-5 block rounded-md border border-gold/40 py-2.5 text-center text-xs font-medium text-gold transition-colors hover:bg-gold/10"
            >
              Visit {currentUser.petName || "Your Pet"} &rarr;
            </Link>
          </div>

          <div className="panel p-5">
            <h2 className="text-base font-display text-foreground">Recent Achievements</h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {achievements.slice(0, 3).map((a) => (
                <div
                  key={a.name}
                  className="rounded-lg border border-border bg-surface-2/60 p-3 text-center"
                >
                  <Gem className="mx-auto size-4 text-gold" strokeWidth={1.75} />
                  <div className="mt-2 text-[11px] font-medium leading-tight text-foreground">
                    {a.name}
                  </div>
                  <div className="mt-0.5 text-[10px] text-gold/80">{a.reward}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
