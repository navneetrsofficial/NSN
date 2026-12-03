import { createFileRoute } from "@tanstack/react-router";
import { Check, UserPlus, X } from "lucide-react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { friendRequests, friends, user } from "@/lib/nsn-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/friends")({
  head: () => ({
    meta: [
      { title: "Friends — TaskNest" },
      {
        name: "description",
        content: "Add challengers by their 7-digit TaskNest ID, accept requests and see who is focusing.",
      },
      { property: "og:title", content: "Friends — TaskNest" },
      { property: "og:description", content: "Add friends with a 7-digit TaskNest ID." },
    ],
  }),
  component: FriendsPage,
});

const statusTone: Record<string, string> = {
  online: "bg-jade",
  focusing: "bg-gold",
  offline: "bg-muted-foreground",
};

function FriendsPage() {
  return (
    <AppShell>
      <PageHeader title="Friends" subtitle={`Your TaskNest ID is ${user.nsnId} — share it to get added.`} />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="panel flex flex-col gap-3 p-4 sm:flex-row">
            <Input placeholder="Enter 7-digit TaskNest ID" maxLength={7} className="bg-surface-2" />
            <Button className="bg-gold text-primary-foreground hover:bg-gold-soft">
              <UserPlus className="size-4" /> Send Request
            </Button>
          </div>

          <div className="panel p-5">
            <h2 className="text-base text-foreground">Your Friends</h2>
            <ul className="mt-4 space-y-3">
              {friends.map((f) => (
                <li key={f.nsnId} className="flex items-center gap-3">
                  <span className="relative grid size-10 place-items-center rounded-full border border-border bg-surface-2 text-[11px] text-muted-foreground">
                    {f.name.slice(0, 2).toUpperCase()}
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border border-surface",
                        statusTone[f.status],
                      )}
                    />
                  </span>
                  <div>
                    <div className="text-sm text-foreground">{f.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {f.title} · ID {f.nsnId}
                    </div>
                  </div>
                  <span className="ml-auto text-[11px] capitalize text-muted-foreground">
                    {f.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="panel p-5">
          <h2 className="text-base text-foreground">Requests</h2>
          <ul className="mt-4 space-y-3">
            {friendRequests.map((r) => (
              <li key={r.nsnId} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-foreground">{r.name}</div>
                  <div className="text-[11px] text-muted-foreground">ID {r.nsnId}</div>
                </div>
                <button className="grid size-8 place-items-center rounded-md border border-jade/40 text-jade hover:bg-jade/10">
                  <Check className="size-3.5" />
                </button>
                <button className="grid size-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground">
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
