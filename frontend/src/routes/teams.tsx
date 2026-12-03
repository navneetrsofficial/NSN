import { createFileRoute } from "@tanstack/react-router";
import { Plus, UserPlus, Users, Check } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  addTeamMemberApi,
  createTeamApi,
  fetchTeamsDataApi,
  type TeamData,
} from "@/lib/social-store";
import { playAudioEffect } from "@/lib/rewards";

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
  const [teams, setTeams] = useState<TeamData[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [recentActivity, setRecentActivity] = useState<{ who: string; what: string; when: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [requiresAuth, setRequiresAuth] = useState(false);

  // Create Team Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [purpose, setPurpose] = useState("Hackathon");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Invite Member Modal
  const [inviteTeamId, setInviteTeamId] = useState<string | null>(null);
  const [inviteUser, setInviteUser] = useState("");
  const [inviteRole, setInviteRole] = useState("Member");

  const loadTeams = async () => {
    setLoading(true);
    try {
      const data = await fetchTeamsDataApi();
      setRequiresAuth(Boolean(data.requiresAuth));
      setTeams(data.teams || []);
      setRecentActivity(data.activity || []);
      if (data.teams?.length > 0 && !selectedTeamId) {
        setSelectedTeamId(data.teams[0]!.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
    const sync = () => loadTeams();
    window.addEventListener("nsn_user_updated", sync);
    return () => window.removeEventListener("nsn_user_updated", sync);
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) {
      setErrorMsg("Please enter a team name.");
      return;
    }
    setErrorMsg(null);
    try {
      const created = await createTeamApi({
        name: teamName.trim(),
        purpose,
        description: description.trim(),
      });
      playAudioEffect("chime");
      setTeamName("");
      setDescription("");
      setIsCreateOpen(false);
      setSelectedTeamId(created.id);
      await loadTeams();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not create team.");
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTeamId || !inviteUser.trim()) return;
    setErrorMsg(null);
    try {
      await addTeamMemberApi(inviteTeamId, {
        username: inviteUser.trim(),
        role: inviteRole,
      });
      playAudioEffect("click");
      setInviteUser("");
      setInviteTeamId(null);
      await loadTeams();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not add team member.");
    }
  };

  const activeTeam = teams.find((t) => t.id === selectedTeamId) || teams[0] || null;

  return (
    <AppShell>
      <PageHeader
        title="Teams"
        subtitle="Create squads, assign roles, and collaborate with registered members."
        action={
          <Button
            onClick={() => {
              setErrorMsg(null);
              setIsCreateOpen(true);
            }}
            className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer"
          >
            <Plus className="size-4 mr-1" /> Create Team
          </Button>
        }
      />

      {errorMsg && (
        <div className="mb-4 rounded-lg border border-ember/40 bg-ember/10 px-4 py-2.5 text-xs text-ember">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="panel p-8 text-center text-sm text-muted-foreground">Loading your teams...</div>
      ) : requiresAuth ? (
        <div className="panel p-8 text-center text-sm text-muted-foreground">
          Please sign in with an account to create and view your teams.
        </div>
      ) : teams.length === 0 ? (
        <div className="panel flex flex-col items-center justify-center p-10 text-center">
          <div className="grid size-12 place-items-center rounded-xl border border-gold/40 bg-surface-2 text-gold">
            <Users className="size-6" />
          </div>
          <h2 className="mt-4 font-display text-lg text-foreground">No Teams Yet</h2>
          <p className="mt-1.5 max-w-md text-xs text-muted-foreground">
            You haven&apos;t joined or created any teams yet. Create a squad and invite friends by their username or 7-digit TaskNest ID.
          </p>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="mt-5 bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer"
          >
            <Plus className="size-4 mr-1" /> Create First Team
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {teams.map((team) => {
              const selected = activeTeam?.id === team.id;
              return (
                <div
                  key={team.id}
                  onClick={() => setSelectedTeamId(team.id)}
                  className={`panel p-5 transition-colors cursor-pointer ${
                    selected ? "border-gold/70 bg-gold/5" : "hover:border-gold/40"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-md border border-gold/30 bg-surface-2 text-gold">
                        <Users className="size-4" strokeWidth={1.75} />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{team.name}</div>
                        <div className="text-[11px] text-muted-foreground">{team.purpose}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-gold/40 text-gold">
                      {team.role}
                    </Badge>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{team.membersCount} {team.membersCount === 1 ? "member" : "members"}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInviteTeamId(team.id);
                      }}
                      className="inline-flex items-center gap-1 text-gold hover:underline cursor-pointer"
                    >
                      <UserPlus className="size-3" /> Invite Member
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="panel p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground">
                  Team Members · {activeTeam?.name}
                </h2>
                {activeTeam && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setInviteTeamId(activeTeam.id)}
                    className="h-7 text-xs border-gold/40 hover:bg-gold/10 cursor-pointer"
                  >
                    <UserPlus className="size-3 mr-1" /> Add
                  </Button>
                )}
              </div>
              <ul className="mt-4 space-y-3">
                {activeTeam?.members.map((m) => (
                  <li key={m.nsnId + m.name} className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full border border-border bg-surface-2 text-[11px] font-semibold text-gold">
                      {m.initials}
                    </span>
                    <div>
                      <div className="text-sm text-foreground">{m.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {m.role} {m.nsnId ? `· ID ${m.nsnId}` : ""}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel p-5">
              <h2 className="text-base font-semibold text-foreground">Recent Activity</h2>
              {recentActivity.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">No recent team activity yet.</p>
              ) : (
                <ul className="mt-4 space-y-3 text-sm">
                  {recentActivity.map((a, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-medium text-foreground">{a.who}</span>
                      <span className="text-muted-foreground">{a.what}</span>
                      <span className="ml-auto text-[11px] text-muted-foreground">{a.when}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}

      {/* Create Team Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Create a New Team</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Start a squad for hackathons, startups, college projects, or accountability groups.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTeam} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Team Name *</label>
              <Input
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. Alpha Builders"
                className="border-border bg-surface-2 text-sm"
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Purpose</label>
              <Select value={purpose} onValueChange={setPurpose}>
                <SelectTrigger className="border-border bg-surface-2 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border bg-surface text-foreground">
                  <SelectItem value="Hackathon">Hackathon</SelectItem>
                  <SelectItem value="Startup">Startup</SelectItem>
                  <SelectItem value="College">College</SelectItem>
                  <SelectItem value="Personal">Personal / Study</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Description (Optional)</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is your squad working on?"
                rows={2}
                className="border-border bg-surface-2 text-sm"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                Create Team
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Invite Member Modal */}
      <Dialog open={Boolean(inviteTeamId)} onOpenChange={(o) => !o && setInviteTeamId(null)}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Add Team Member</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Enter their registered username or 7-digit TaskNest ID.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInviteMember} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Username or 7-digit TaskNest ID *</label>
              <Input
                value={inviteUser}
                onChange={(e) => setInviteUser(e.target.value)}
                placeholder="e.g. alex or 4857291"
                className="border-border bg-surface-2 text-sm"
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Role</label>
              <Input
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                placeholder="e.g. Developer, Designer, Reviewer"
                className="border-border bg-surface-2 text-sm"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteTeamId(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                <Check className="size-4 mr-1" /> Add to Team
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
