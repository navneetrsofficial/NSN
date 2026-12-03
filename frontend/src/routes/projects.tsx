import { createFileRoute, Link, Outlet, useChildMatches } from "@tanstack/react-router";
import { FolderKanban, Plus, Sparkles, Users, Layers, Rocket, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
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
  createNewProjectApi,
  fetchProjectsAndActivity,
  type ProjectDetailData,
  type ProjectKind,
  type WorkspaceActivityItem,
} from "@/lib/projects-store";
import { awardRewards, playAudioEffect } from "@/lib/rewards";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects — TaskNest" },
      {
        name: "description",
        content:
          "A professional workspace for team projects: roles, assigned tasks, proof submission and leader verification.",
      },
      { property: "og:title", content: "Projects — TaskNest" },
      { property: "og:description", content: "Team projects with a verification workflow." },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const childMatches = useChildMatches();
  const [projectList, setProjectList] = useState<ProjectDetailData[]>([]);
  const [recentActivity, setRecentActivity] = useState<WorkspaceActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<ProjectKind>("Hackathon");
  const [about, setAbout] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await fetchProjectsAndActivity();
      setProjectList(data.projects);
      setRecentActivity(data.activity);
    } catch (e) {
      console.error("Failed to fetch projects:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    const handleUpdate = () => loadProjects();
    window.addEventListener("nsn_projects_updated", handleUpdate);
    window.addEventListener("nsn_user_updated", handleUpdate);
    return () => {
      window.removeEventListener("nsn_projects_updated", handleUpdate);
      window.removeEventListener("nsn_user_updated", handleUpdate);
    };
  }, []);

  if (childMatches.length > 0) {
    return <Outlet />;
  }

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Please enter a project name.");
      return;
    }
    setFormError("");
    setIsSubmitting(true);

    try {
      const newProj = await createNewProjectApi({
        name: name.trim(),
        kind,
        about: about.trim() || `Workspace for ${name.trim()}. Plan milestones and invite members.`,
      });

      playAudioEffect("chime");
      awardRewards({
        xp: 60,
        gold: 25,
        message: `Project Created: ${newProj.name}!`,
      });

      setName("");
      setAbout("");
      setKind("Hackathon");
      setIsModalOpen(false);
      await loadProjects();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not create project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getKindBadge = (projectKind: string) => {
    switch (projectKind.toLowerCase()) {
      case "hackathon":
        return { icon: Trophy, color: "border-gold/40 bg-gold/10 text-gold" };
      case "startup":
        return { icon: Rocket, color: "border-violet-arcane/40 bg-violet-arcane/10 text-violet-arcane" };
      default:
        return { icon: Layers, color: "border-jade/40 bg-jade/10 text-jade" };
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="My Projects"
        subtitle="Create workspaces, invite teammates, assign milestones, and verify submitted proofs."
        action={
          <Button
            onClick={() => {
              playAudioEffect("click");
              setIsModalOpen(true);
            }}
            className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer font-medium shadow-md transition-all active:scale-95"
          >
            <Plus className="size-4 mr-1.5" /> Create New Project
          </Button>
        }
      />

      {loading ? (
        <div className="panel p-8 text-center text-sm text-muted-foreground">
          Loading your projects...
        </div>
      ) : projectList.length === 0 ? (
        <div className="panel flex flex-col items-center justify-center p-10 text-center">
          <div className="grid size-12 place-items-center rounded-xl border border-gold/40 bg-surface-2 text-gold">
            <FolderKanban className="size-6" />
          </div>
          <h2 className="mt-4 font-display text-lg text-foreground">No Projects Yet</h2>
          <p className="mt-1.5 max-w-md text-xs text-muted-foreground leading-relaxed">
            You only see projects you created or were invited to. Launch your first project to organize tasks and collaborate with your team.
          </p>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="mt-5 bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer font-medium"
          >
            <Plus className="size-4 mr-1.5" /> Create First Project
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projectList.map((project) => {
            const badge = getKindBadge(project.kind);
            const BadgeIcon = badge.icon;

            return (
              <Link
                key={project.id}
                to="/projects/$projectId"
                params={{ projectId: project.id }}
                className="panel group relative flex flex-col justify-between p-5 transition-all duration-200 hover:border-gold/60 hover:shadow-lg hover:shadow-gold/5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-md border border-gold/30 bg-surface-2 text-gold group-hover:scale-105 transition-transform">
                        <FolderKanban className="size-4" strokeWidth={1.75} />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-foreground group-hover:text-gold transition-colors">
                          {project.name}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium border ${badge.color}`}
                          >
                            <BadgeIcon className="size-2.5" />
                            {project.kind}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs line-clamp-2 text-muted-foreground leading-relaxed">
                    {project.about}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-border/60">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="size-3 text-gold/70" />
                      {project.members.length} {project.members.length === 1 ? "member" : "members"}
                    </span>
                    <span>{project.tasks.length} tasks</span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-gold transition-all duration-500"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-foreground">{project.progress}%</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Activity Log */}
      <div className="panel mt-8 p-5">
        <h2 className="text-base font-semibold text-foreground">Recent Activity</h2>
        {recentActivity.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            No project activity yet. Actions in your projects will show up here.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {recentActivity.map((a, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface-2 text-[11px] font-medium text-muted-foreground">
                  {a.who.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-foreground">
                  <strong className="font-medium text-foreground">{a.who}</strong>{" "}
                  <span className="text-muted-foreground">{a.what}</span>
                </span>
                <span className="ml-auto text-[11px] text-muted-foreground">{a.when}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Create Project Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-display text-foreground">
              <Sparkles className="size-5 text-gold" />
              Create New Project
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Launch a shared workspace. You can invite teammates by username or TaskNest ID anytime.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateProject} className="space-y-4 pt-2">
            {formError && (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 p-2.5 text-xs text-destructive">
                {formError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="project-name" className="text-xs font-medium text-foreground">
                Name of Project <span className="text-gold">*</span>
              </label>
              <Input
                id="project-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. AI MedAssist, Solana Pay, or StudyHub"
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="project-kind" className="text-xs font-medium text-foreground">
                Project Category <span className="text-gold">*</span>
              </label>
              <Select value={kind} onValueChange={(val) => setKind(val as ProjectKind)}>
                <SelectTrigger id="project-kind" className="border-border bg-surface-2 text-sm focus:ring-gold">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="border-border bg-surface text-foreground">
                  <SelectItem value="Hackathon">🏆 Hackathon</SelectItem>
                  <SelectItem value="Startup">🚀 Startup</SelectItem>
                  <SelectItem value="Project">📂 Project (Personal / Side)</SelectItem>
                  <SelectItem value="Coursework">🎓 Coursework</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="project-about" className="text-xs font-medium text-foreground">
                About / Goals <span className="text-muted-foreground">(Optional)</span>
              </label>
              <Textarea
                id="project-about"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Describe the mission, target deliverables, or tech stack..."
                rows={3}
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
              />
            </div>

            <DialogFooter className="pt-2 sm:space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="border-border hover:bg-secondary cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer font-medium"
              >
                <Plus className="size-4 mr-1" /> {isSubmitting ? "Creating..." : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
