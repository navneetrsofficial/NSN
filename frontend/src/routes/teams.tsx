import { createFileRoute } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { activity, projects, teams } from "@/lib/nsn-data";

export const Route = createFileRoute("/teams")({
  head: () => ({
    meta: [
      { title: "Teams — TaskNest" },
      {
        name: "description",
        content: "Your squads: members, roles, shared projects and recent team activity.",
      },
      { property: "og:title", content: "Teams — TaskNest" },
      { property: "og:description", content: "Squads, roles and shared projects in TaskNest." },
    ],
  }),
  component: TeamsPage,
});

function TeamsPage() {
  return (
    <AppShell>
      <PageHeader
        title="Teams"
        subtitle="Your squads and the roles you hold in them."
        action={
          <Button className="bg-gold text-primary-foreground hover:bg-gold-soft">
            <Plus className="size-4" /> Create Team
          </Button>
        }
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {teams.map((team) => (
          <div key={team.id} className="panel p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-md border border-gold/30 bg-surface-2 text-gold">
                  <Users className="size-4" strokeWidth={1.75} />
                </span>
                <div>
                  <div className="text-sm text-foreground">{team.name}</div>
                  <div className="text-[11px] text-muted-foreground">{team.purpose}</div>
                </div>
              </div>
              <Badge variant="outline" className="border-gold/40 text-gold">
                {team.role}
              </Badge>
            </div>
            <div className="mt-4 text-[11px] text-muted-foreground">
              {team.members} members · {team.projects} projects
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="panel p-5">
          <h2 className="text-base text-foreground">Team Members · SIH Team</h2>
          <ul className="mt-4 space-y-3">
            {projects[0]?.members.map((m) => (
              <li key={m.nsnId} className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full border border-border bg-surface-2 text-[11px] text-muted-foreground">
                  {m.initials}
                </span>
                <div>
                  <div className="text-sm text-foreground">{m.name}</div>
                  <div className="text-[11px] text-muted-foreground">{m.role}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel p-5">
          <h2 className="text-base text-foreground">Recent Activity</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {activity.map((a, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-foreground">{a.who}</span>
                <span className="text-muted-foreground">{a.what}</span>
                <span className="ml-auto text-[11px] text-muted-foreground">{a.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
