import { createFileRoute } from "@tanstack/react-router";
import { Plus, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { StreakCountdownCard, VerifiedQuestList } from "@/components/nsn/QuestSystem";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tasks as seedTasks, type Task } from "@/lib/nsn-data";
import { addCustomQuest, getAllQuests } from "@/lib/quest-store";
import { playAudioEffect } from "@/lib/rewards";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "My Tasks — TaskNest" },
      {
        name: "description",
        content: "Your personal quest log. Every verified quest earns XP, Gold and damages bosses.",
      },
      { property: "og:title", content: "My Tasks — TaskNest" },
      { property: "og:description", content: "Your personal quest log in TaskNest." },
    ],
  }),
  component: TasksPage,
});

function TasksPage() {
  const [list, setList] = useState<Task[]>(seedTasks);
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");

  useEffect(() => {
    setList(getAllQuests());
    const syncTasks = () => setList(getAllQuests());
    window.addEventListener("nsn_tasks_updated", syncTasks);
    window.addEventListener("nsn_user_updated", syncTasks);
    return () => {
      window.removeEventListener("nsn_tasks_updated", syncTasks);
      window.removeEventListener("nsn_user_updated", syncTasks);
    };
  }, []);

  const add = () => {
    if (!draft.trim()) return;
    addCustomQuest(draft, priority);
    setDraft("");
    setList(getAllQuests());
    playAudioEffect("click");
  };

  const visible = list.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );
  const earned = list.filter((t) => t.done).reduce((s, t) => s + t.xp, 0);

  return (
    <AppShell>
      <PageHeader
        title="My Tasks & Quests"
        subtitle={`${list.filter((t) => !t.done).length} active quests · ${earned} XP verified`}
      />

      <div className="mb-5 grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="panel flex flex-col justify-between gap-3 p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-gold shrink-0" />
            <span>
              Quests cannot be checked off with a fake click — start a quest, complete the real task, and
              submit proof to claim XP &amp; your daily streak.
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
              placeholder="Declare a new quest or mission…"
              className="bg-surface-2 focus-visible:ring-gold"
            />
            <div className="flex gap-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Task["priority"])}
                className="rounded-md border border-border bg-surface-2 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-gold"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority (Ember)</option>
              </select>
              <Button
                onClick={add}
                className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer font-medium"
              >
                <Plus className="size-4 mr-1" /> Add Quest
              </Button>
            </div>
          </div>
        </div>

        <StreakCountdownCard />
      </div>

      <Tabs value={filter} onValueChange={setFilter} className="mb-4">
        <TabsList className="bg-surface">
          <TabsTrigger value="all">All Quests ({list.length})</TabsTrigger>
          <TabsTrigger value="open">Active ({list.filter((t) => !t.done).length})</TabsTrigger>
          <TabsTrigger value="done">Verified ({list.filter((t) => t.done).length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <VerifiedQuestList quests={visible} />
    </AppShell>
  );
}
