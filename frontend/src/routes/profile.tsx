import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Coins,
  Copy,
  Check,
  Flame,
  Gem,
  Award,
  Swords,
  Timer,
  CheckCircle2,
  PawPrint,
  FolderKanban,
  Edit3,
  Shield,
  Sparkles,
} from "lucide-react";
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
  DEFAULT_USER,
  getCurrentUser,
  getAvatarImage,
  getPetImage,
  saveCurrentUser,
  updateProfileOnBackend,
  type AuthUser,
} from "@/lib/auth-store";
import { fetchProjectsAndActivity, type ProjectDetailData } from "@/lib/projects-store";
import { getEffectiveStreak } from "@/lib/quest-store";
import { awardRewards, playAudioEffect } from "@/lib/rewards";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — TaskNest" },
      {
        name: "description",
        content: "View your adventurer status, character avatar, equipped companion, and trophies.",
      },
      { property: "og:title", content: "Adventurer Profile — TaskNest" },
      { property: "og:description", content: "Your TaskNest character profile and achievements." },
    ],
  }),
  component: ProfilePage,
});

const PROFILE_TITLES = [
  "New Challenger",
  "Cyber Vanguard",
  "Productivity Paladin",
  "Arcane Architect",
  "Shadow Operative",
  "Focus Knight",
];

function ProfilePage() {
  const [user, setUser] = useState<AuthUser>(DEFAULT_USER);
  const [copiedId, setCopiedId] = useState(false);
  const [projectsList, setProjectsList] = useState<ProjectDetailData[]>([]);

  // Edit Profile Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState(DEFAULT_USER.name);
  const [editTitle, setEditTitle] = useState(DEFAULT_USER.title || "Challenger");
  const [bio, setBio] = useState(DEFAULT_USER.bio || "Leveling up daily through deep focus and relentless execution.");
  const [editBio, setEditBio] = useState(bio);

  useEffect(() => {
    const syncUser = () => {
      const current = getCurrentUser();
      setUser(current);
      if (current.bio) setBio(current.bio);
    };
    const syncProjects = () => {
      fetchProjectsAndActivity()
        .then((res) => setProjectsList(res.projects))
        .catch(() => {});
    };

    syncUser();
    syncProjects();

    window.addEventListener("nsn_user_updated", syncUser);
    window.addEventListener("nsn_projects_updated", syncProjects);

    return () => {
      window.removeEventListener("nsn_user_updated", syncUser);
      window.removeEventListener("nsn_projects_updated", syncProjects);
    };
  }, []);

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.nsnId);
    setCopiedId(true);
    playAudioEffect("click");
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = editName.trim() || user.name;
    const cleanBio = editBio.trim();
    const updated: AuthUser = {
      ...user,
      name: cleanName,
      title: editTitle,
      bio: cleanBio,
    };
    saveCurrentUser(updated);
    setBio(cleanBio);
    updateProfileOnBackend({
      display_name: cleanName,
      title: editTitle,
      bio: cleanBio,
    });

    playAudioEffect("chime");
    awardRewards({
      xp: 20,
      gold: 10,
      message: "Profile Updated!",
    });
    setIsEditOpen(false);
  };

  const avatarSrc = getAvatarImage(user.avatarId);
  const petSrc = getPetImage(user.petSpecies);

  return (
    <AppShell>
      <PageHeader
        title="Adventurer Profile"
        subtitle="Your combat identity, battle companion, combat record, and accolades."
        action={
          <Button
            onClick={() => {
              setEditName(user.name);
              setEditTitle(user.title || "New Challenger");
              setEditBio(bio);
              setIsEditOpen(true);
            }}
            variant="outline"
            className="border-border hover:border-gold/50 cursor-pointer text-xs"
          >
            <Edit3 className="size-3.5 mr-1.5 text-gold" /> Edit Identity
          </Button>
        }
      />

      {/* Hero Profile Card */}
      <div className="panel relative overflow-hidden p-6 sm:p-8">
        {/* Subtle decorative background glow */}
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-gold/5 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 size-80 rounded-full bg-violet-arcane/5 blur-3xl" />

        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          {/* Avatar Portrait with Level Ring */}
          <div className="relative shrink-0">
            <div className="size-28 sm:size-32 overflow-hidden rounded-2xl border-2 border-gold/60 bg-surface-2 shadow-xl shadow-gold/10 ring-4 ring-gold/20">
              <img
                src={avatarSrc}
                alt={user.name}
                className="size-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
            <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/70 bg-surface px-3 py-0.5 text-[11px] font-bold text-gold shadow-md">
              Lv. {user.level} {user.title || "Vanguard"}
            </span>
          </div>

          {/* User Details */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
              <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                {user.name}
              </h1>
              <Badge variant="outline" className="border-gold/40 bg-gold/10 text-gold text-xs">
                @{user.username}
              </Badge>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground sm:justify-start">
              <button
                type="button"
                onClick={handleCopyId}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-gold transition-colors cursor-pointer"
                title="Click to copy TaskNest ID"
              >
                <span>TaskNest ID: <strong>{user.nsnId}</strong></span>
                {copiedId ? (
                  <Check className="size-3 text-jade" />
                ) : (
                  <Copy className="size-3 opacity-70" />
                )}
              </button>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Shield className="size-3 text-gold" />
                Class: {user.avatarId.replace("-", " ").toUpperCase()}
              </span>
            </div>

            <p className="mt-3.5 max-w-xl text-xs sm:text-sm text-foreground/85 italic leading-relaxed">
              "{bio}"
            </p>

            {/* Level Bar */}
            <div className="mt-5 max-w-md">
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span className="font-medium text-foreground">Level Progression</span>
                <span>
                  <strong>{user.xp}</strong> / {user.xpToNext} XP
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-gold transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (user.xp / user.xpToNext) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Quick Currency Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <div className="flex items-center gap-1.5 rounded-lg border border-gold/30 bg-surface-2 px-3 py-1.5 text-xs font-semibold text-gold">
                <Coins className="size-4" />
                <span>{user.gold} Gold</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-violet-arcane/30 bg-surface-2 px-3 py-1.5 text-xs font-semibold text-violet-arcane">
                <Gem className="size-4" />
                <span>{user.gems} Gems</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-ember/30 bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ember">
                <Flame className="size-4" />
                <span>{getEffectiveStreak(user)} Day Streak</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Companion & Stats */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Companion Card */}
        <div className="panel flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <PawPrint className="size-4 text-gold" /> Equipped Companion
              </h2>
              <Badge variant="outline" className="border-gold/40 text-gold text-[10px]">
                Active Ally
              </Badge>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-gold/40 bg-surface-2 p-1.5 shadow-md">
                <img
                  src={petSrc}
                  alt={user.petName}
                  className="size-full object-contain"
                />
              </div>
              <div>
                <div className="text-base font-semibold text-foreground">{user.petName}</div>
                <div className="text-xs text-muted-foreground capitalize">
                  Species: {user.petSpecies} Companion
                </div>
                <div className="mt-1 text-[11px] font-medium text-gold">
                  Lv. 1 · Happy & Ready
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-border/60 pt-3 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Vitality</span>
                <span className="text-jade font-medium">92%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-jade" style={{ width: "92%" }} />
              </div>

              <div className="flex justify-between text-muted-foreground pt-1">
                <span>Happiness</span>
                <span className="text-gold font-medium">85%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-gold" style={{ width: "85%" }} />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-border/60">
            <Link
              to="/pet"
              className="inline-flex w-full items-center justify-center rounded-md bg-secondary/80 py-2 text-xs font-medium text-foreground hover:bg-gold/20 hover:text-gold transition-colors"
            >
              <PawPrint className="size-3.5 mr-1.5" /> Care & Train Companion
            </Link>
          </div>
        </div>

        {/* Combat & Productivity Record */}
        <div className="panel p-5 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Award className="size-4 text-gold" /> Battle & Productivity Record
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-center">
              <CheckCircle2 className="mx-auto size-5 text-jade" />
              <div className="mt-2 text-xl font-bold text-foreground">24</div>
              <div className="text-[11px] text-muted-foreground">Quests Finished</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-center">
              <Timer className="mx-auto size-5 text-gold" />
              <div className="mt-2 text-xl font-bold text-foreground">18h 40m</div>
              <div className="text-[11px] text-muted-foreground">Focus Clocked</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-center">
              <Swords className="mx-auto size-5 text-ember" />
              <div className="mt-2 text-xl font-bold text-foreground">1,420</div>
              <div className="text-[11px] text-muted-foreground">Hydra Boss DMG</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-2 p-3 text-center">
              <FolderKanban className="mx-auto size-5 text-violet-arcane" />
              <div className="mt-2 text-xl font-bold text-foreground">{projectsList.length}</div>
              <div className="text-[11px] text-muted-foreground">Active Projects</div>
            </div>
          </div>

          {/* Trophy Cabinet */}
          <div className="mt-5 border-t border-border/60 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Trophy Hall & Honors
            </h3>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-lg border border-gold/40 bg-surface-2/60 p-2.5">
                <span className="grid size-8 place-items-center rounded-md bg-gold/20 text-gold">
                  🏆
                </span>
                <div>
                  <div className="text-xs font-semibold text-foreground">Hydra Conqueror</div>
                  <div className="text-[10px] text-muted-foreground">Dealt 500+ boss DMG</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-lg border border-ember/40 bg-surface-2/60 p-2.5">
                <span className="grid size-8 place-items-center rounded-md bg-ember/20 text-ember">
                  🔥
                </span>
                <div>
                  <div className="text-xs font-semibold text-foreground">Iron Will</div>
                  <div className="text-[10px] text-muted-foreground">7-Day focus streak</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-lg border border-jade/40 bg-surface-2/60 p-2.5">
                <span className="grid size-8 place-items-center rounded-md bg-jade/20 text-jade">
                  🛡️
                </span>
                <div>
                  <div className="text-xs font-semibold text-foreground">Squad Anchor</div>
                  <div className="text-[10px] text-muted-foreground">100% verified milestones</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Squad Projects */}
      <div className="panel mt-6 p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <FolderKanban className="size-4 text-gold" /> Active Projects & Squads
          </h2>
          <Link
            to="/projects"
            className="text-xs font-medium text-gold hover:underline"
          >
            View All ({projectsList.length}) →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projectsList.slice(0, 3).map((p) => (
            <Link
              key={p.id}
              to="/projects/$projectId"
              params={{ projectId: p.id }}
              className="rounded-lg border border-border bg-surface-2/40 p-3.5 transition-colors hover:border-gold/50"
            >
              <div className="flex items-start justify-between">
                <div className="font-semibold text-sm text-foreground">{p.name}</div>
                <Badge variant="outline" className="border-gold/30 text-[10px] text-gold">
                  {p.kind}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-1">{p.about}</p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{p.members.length} members</span>
                <span className="text-gold font-medium">{p.progress}%</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-display">
              <Sparkles className="size-5 text-gold" /> Edit Adventurer Identity
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Update your display moniker, combat title, and motto.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProfile} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label htmlFor="edit-name" className="text-xs font-medium">
                Adventurer Name <span className="text-gold">*</span>
              </label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Your name"
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-title" className="text-xs font-medium">
                Title / Moniker
              </label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="e.g. Cyber Vanguard"
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-bio" className="text-xs font-medium">
                Adventurer Bio & Motto
              </label>
              <Textarea
                id="edit-bio"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="What drives you forward each day?"
                rows={3}
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditOpen(false)}
                className="border-border hover:bg-secondary cursor-pointer"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                Save Profile
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
