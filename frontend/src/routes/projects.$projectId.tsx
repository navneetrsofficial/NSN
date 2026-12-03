import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  MessageSquare,
  RotateCcw,
  UserPlus,
  Plus,
  XCircle,
  Users,
  Check,
  Video,
  Upload,
  ExternalLink,
} from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { statusLabel, type ProofKind, type ProjectTask } from "@/lib/nsn-data";
import {
  addProjectMemberApi,
  addProjectTaskApi,
  fetchProjectDetailApi,
  reviewProjectTaskApi,
  sendProjectChatApi,
  submitTaskProofApi,
  updateProjectMeetingApi,
  type ProjectDetailData,
} from "@/lib/projects-store";
import { fetchFriendsDataApi, type FriendEntry } from "@/lib/social-store";
import { awardRewards, playAudioEffect } from "@/lib/rewards";

export const Route = createFileRoute("/projects/$projectId")({
  head: () => ({
    meta: [
      { title: "Project Workspace — TaskNest" },
      { property: "og:title", content: "Project Workspace — TaskNest" },
    ],
  }),
  component: ProjectDetail,
});

const statusTone: Record<ProjectTask["status"], string> = {
  todo: "border-border text-muted-foreground",
  in_progress: "border-violet-arcane/50 text-violet-arcane",
  in_review: "border-gold/50 text-gold",
  changes: "border-ember/50 text-ember",
  done: "border-jade/50 text-jade",
};

function ProjectDetail() {
  const { projectId } = Route.useParams();
  const [project, setProject] = useState<ProjectDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [friendsList, setFriendsList] = useState<FriendEntry[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);

  // Chat state
  const [chatInput, setChatInput] = useState("");

  // Add Member Modal State
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("Developer");
  const [memberId, setMemberId] = useState("");

  // Add Task Modal State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskXp, setTaskXp] = useState(100);

  // Submit Proof Modal State
  const [proofTask, setProofTask] = useState<ProjectTask | null>(null);
  const [proofKind, setProofKind] = useState<ProofKind>("GitHub");
  const [proofLabel, setProofLabel] = useState("");

  // Meeting Modal State
  const [isMeetingOpen, setIsMeetingOpen] = useState(false);
  const [meetingDraft, setMeetingDraft] = useState("");

  const loadDetail = async () => {
    setLoading(true);
    try {
      const [proj, friendsRes] = await Promise.all([
        fetchProjectDetailApi(projectId),
        fetchFriendsDataApi().catch(() => ({ friends: [] })),
      ]);
      setProject(proj);
      setMeetingDraft(proj?.meetingLink || "");
      setFriendsList(friendsRes.friends || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [projectId]);

  const showErr = (msg: string) => {
    setActionError(msg);
    setTimeout(() => setActionError(null), 4000);
  };

  const handleReviewStatus = async (taskId: string, status: ProjectTask["status"], taskObj: ProjectTask) => {
    if (!project) return;
    try {
      const updated = await reviewProjectTaskApi(project.id, taskId, status);
      setProject(updated);
      if (status === "done") {
        playAudioEffect("chime");
        awardRewards({
          xp: taskObj.xp,
          gold: Math.round(taskObj.xp / 3),
          message: `Task Verified: ${taskObj.title}`,
        });
      } else {
        playAudioEffect("click");
      }
    } catch (err) {
      showErr(err instanceof Error ? err.message : "Could not update task status.");
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || (!memberName.trim() && !memberId.trim())) return;
    try {
      const updated = await addProjectMemberApi(project.id, {
        name: memberName.trim() || memberId.trim(),
        role: memberRole,
        nsnId: memberId.trim(),
      });
      setProject(updated);
      playAudioEffect("click");
      setMemberName("");
      setMemberId("");
      setIsMemberModalOpen(false);
    } catch (err) {
      showErr(err instanceof Error ? err.message : "Could not add member.");
    }
  };

  const handleInviteFriend = async (f: FriendEntry) => {
    if (!project) return;
    try {
      const updated = await addProjectMemberApi(project.id, {
        name: f.username,
        role: "Member",
        nsnId: f.nsnId,
      });
      setProject(updated);
      playAudioEffect("click");
    } catch (err) {
      showErr(err instanceof Error ? err.message : "Could not add friend.");
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !taskTitle.trim()) return;
    const assignee = taskAssignee || project.members[0]?.name || "Leader";
    try {
      const updated = await addProjectTaskApi(project.id, {
        title: taskTitle.trim(),
        assignee,
        xp: taskXp,
      });
      setProject(updated);
      playAudioEffect("click");
      setTaskTitle("");
      setIsTaskModalOpen(false);
    } catch (err) {
      showErr(err instanceof Error ? err.message : "Could not assign task.");
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !proofTask || !proofLabel.trim()) return;
    try {
      const updated = await submitTaskProofApi(project.id, proofTask.id, {
        kind: proofKind,
        label: proofLabel.trim(),
      });
      setProject(updated);
      playAudioEffect("chime");
      setProofTask(null);
      setProofLabel("");
    } catch (err) {
      showErr(err instanceof Error ? err.message : "Could not submit proof.");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !chatInput.trim()) return;
    try {
      const updated = await sendProjectChatApi(project.id, chatInput.trim());
      setProject(updated);
      setChatInput("");
      playAudioEffect("click");
    } catch (err) {
      showErr(err instanceof Error ? err.message : "Could not send message.");
    }
  };

  const handleSaveMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    try {
      const link = meetingDraft.trim() || `https://meet.jit.si/tasknest-${project.id.slice(0, 8)}`;
      const updated = await updateProjectMeetingApi(project.id, link);
      setProject(updated);
      setMeetingDraft(updated.meetingLink || link);
      playAudioEffect("click");
      setIsMeetingOpen(false);
    } catch (err) {
      showErr(err instanceof Error ? err.message : "Could not save meeting link.");
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="panel p-8 text-center text-sm text-muted-foreground">
          Loading project workspace...
        </div>
      </AppShell>
    );
  }

  if (!project) {
    return (
      <AppShell>
        <Link
          to="/projects"
          className="mb-4 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-gold"
        >
          <ArrowLeft className="size-3.5" /> Back to Projects
        </Link>
        <div className="panel p-8 text-center text-sm text-muted-foreground">
          Project not found or you do not have access to this workspace.
        </div>
      </AppShell>
    );
  }

  const tasks = project.tasks || [];
  const members = project.members || [];
  const chatMessages = project.chat || [];
  const review = tasks.filter((t) => t.status === "in_review");

  return (
    <AppShell>
      <Link
        to="/projects"
        className="mb-4 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-gold transition-colors"
      >
        <ArrowLeft className="size-3.5" /> Back to Projects
      </Link>

      <PageHeader
        title={project.name}
        subtitle={`${project.kind} · ${members.length} members · ${tasks.length} tasks`}
        action={
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setIsMemberModalOpen(true)}
              variant="outline"
              className="border-border hover:border-gold/50 cursor-pointer text-xs"
            >
              <UserPlus className="size-3.5 mr-1 text-gold" /> Add Member
            </Button>
            <Button
              onClick={() => setIsTaskModalOpen(true)}
              className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer text-xs font-medium"
            >
              <Plus className="size-3.5 mr-1" /> Add Task
            </Button>
          </div>
        }
      />

      {actionError && (
        <div className="mb-4 rounded-lg border border-ember/40 bg-ember/10 px-4 py-2.5 text-xs text-ember">
          {actionError}
        </div>
      )}

      <Tabs defaultValue="overview">
        <TabsList className="bg-surface">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger>
          <TabsTrigger value="verification">Verification ({review.length})</TabsTrigger>
          <TabsTrigger value="members">Members ({members.length})</TabsTrigger>
          <TabsTrigger value="chat">Chat ({chatMessages.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="panel p-5">
            <h2 className="text-base font-semibold text-foreground">About Project</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.about}</p>

            <div className="mt-6">
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>Progress Milestone</span>
                <span>{project.progress}% completed</span>
              </div>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-gold transition-all duration-500"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-md border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs text-gold">
                Category: {project.kind}
              </span>
              <span className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-xs text-muted-foreground">
                Active Squad: {members.length} Contributors
              </span>
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="text-base font-semibold text-foreground">Quick Actions</h2>
            <div className="mt-4 space-y-2">
              <Button
                variant="outline"
                onClick={() => setIsTaskModalOpen(true)}
                className="w-full justify-start cursor-pointer border-border hover:border-gold/50"
              >
                <Plus className="size-4 mr-2 text-gold" /> Add Task
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsMemberModalOpen(true)}
                className="w-full justify-start cursor-pointer border-border hover:border-gold/50"
              >
                <UserPlus className="size-4 mr-2 text-gold" /> Invite Members
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsMeetingOpen(true)}
                className="w-full justify-start cursor-pointer border-border hover:border-gold/50"
              >
                <Video className="size-4 mr-2 text-gold" /> {project.meetingLink ? "Squad Meeting Room" : "Set Meeting Link"}
              </Button>
              {project.meetingLink && (
                <a
                  href={project.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-jade/40 bg-jade/10 py-2 text-xs font-medium text-jade hover:bg-jade/20"
                >
                  Join Active Call <ExternalLink className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="mt-5 space-y-2.5">
          {tasks.length === 0 ? (
            <div className="panel p-8 text-center text-sm text-muted-foreground">
              No tasks yet for this project. Click <strong>Add Task</strong> above to assign milestones!
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground">{task.title}</div>
                  <div className="mt-1 text-[11px] text-muted-foreground">
                    Assigned to: <strong className="text-foreground">{task.assignee}</strong> · +{task.xp} XP
                    {task.proof && (
                      <span className="ml-2 text-gold">· Proof: {task.proof.label}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {task.status !== "done" && task.status !== "in_review" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setProofTask(task);
                        setProofLabel("");
                      }}
                      className="border-gold/40 text-gold hover:bg-gold/10 cursor-pointer text-xs"
                    >
                      <Upload className="size-3.5 mr-1" /> Submit Proof
                    </Button>
                  )}
                  <Badge variant="outline" className={statusTone[task.status]}>
                    {statusLabel[task.status]}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="verification" className="mt-5 space-y-3">
          <p className="text-sm text-muted-foreground">
            Submitted proof waiting for verification.
          </p>
          {review.length === 0 && (
            <div className="panel p-6 text-center text-sm text-muted-foreground">
              Nothing waiting in review. Team members can click &ldquo;Submit Proof&rdquo; on any task to send work here.
            </div>
          )}
          {review.map((task) => (
            <div key={task.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-foreground">{task.title}</div>
                  <div className="mt-1 text-[11px] text-muted-foreground">
                    Submitted by {task.assignee} · {task.proof?.submitted || "Recently"}
                  </div>
                </div>
                <Badge variant="outline" className="border-gold/50 text-gold">
                  {task.proof?.kind || "Deliverable"} proof
                </Badge>
              </div>

              {task.proof && (
                <div className="mt-4 flex items-center gap-3 rounded-md border border-border bg-surface-2/50 px-3 py-3">
                  <FileText className="size-4 text-muted-foreground" />
                  <span className="truncate text-xs text-foreground">{task.proof.label}</span>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  onClick={() => handleReviewStatus(task.id, "done", task)}
                  className="bg-jade text-primary-foreground hover:bg-jade/85 cursor-pointer text-xs"
                >
                  <CheckCircle2 className="size-4 mr-1" /> Approve & Award XP
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleReviewStatus(task.id, "changes", task)}
                  className="cursor-pointer text-xs"
                >
                  <RotateCcw className="size-4 mr-1" /> Request Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleReviewStatus(task.id, "todo", task)}
                  className="border-ember/50 text-ember cursor-pointer text-xs"
                >
                  <XCircle className="size-4 mr-1" /> Reject
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="members" className="mt-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Squad members and contributors in this project</p>
            <Button
              onClick={() => setIsMemberModalOpen(true)}
              size="sm"
              className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer text-xs"
            >
              <UserPlus className="size-3.5 mr-1" /> Add Member
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
              <div key={m.nsnId + m.name} className="panel flex items-center gap-3 p-4">
                <span className="grid size-10 place-items-center rounded-full border border-gold/30 bg-surface-2 text-xs font-bold text-gold">
                  {m.initials}
                </span>
                <div>
                  <div className="text-sm font-semibold text-foreground">{m.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {m.role} · ID {m.nsnId}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="chat" className="mt-5">
          <div className="panel p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <MessageSquare className="size-4 text-gold" /> Project Chat
            </h2>
            {chatMessages.length === 0 ? (
              <p className="mt-4 text-xs text-muted-foreground">
                No messages yet. Start the conversation with your teammates!
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {chatMessages.map((m, i) => (
                  <li key={m.id || i} className="rounded-md border border-border bg-surface-2/50 p-3">
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span className="font-semibold text-gold">{m.who}</span>
                      <span>{m.when}</span>
                    </div>
                    <p className="mt-1 text-sm text-foreground">{m.text}</p>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Write a message to your squad…"
                className="bg-surface-2 text-sm focus-visible:ring-gold"
              />
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                Send
              </Button>
            </form>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Member Modal */}
      <Dialog open={isMemberModalOpen} onOpenChange={setIsMemberModalOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-display">
              <Users className="size-5 text-gold" /> Add Team Member
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Invite a registered user by their username or 7-digit TaskNest ID so this project appears on their dashboard too.
            </DialogDescription>
          </DialogHeader>

          {friendsList.length > 0 && (
            <div className="space-y-1.5 border-b border-border/60 pb-3">
              <div className="text-[11px] font-medium text-muted-foreground">Quick-Add Friend</div>
              <div className="flex flex-wrap gap-1.5">
                {friendsList.map((f) => (
                  <Button
                    key={f.nsnId}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleInviteFriend(f)}
                    className="h-7 text-xs border-gold/40 hover:bg-gold/10 cursor-pointer"
                  >
                    + {f.name} ({f.nsnId})
                  </Button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleAddMember} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label htmlFor="member-name" className="text-xs font-medium">
                Username or Name <span className="text-gold">*</span>
              </label>
              <Input
                id="member-name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Registered username (or display name)"
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="member-role" className="text-xs font-medium">
                Role in Project
              </label>
              <Select value={memberRole} onValueChange={setMemberRole}>
                <SelectTrigger id="member-role" className="border-border bg-surface-2 text-sm focus:ring-gold">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent className="border-border bg-surface text-foreground">
                  <SelectItem value="Developer">💻 Developer</SelectItem>
                  <SelectItem value="Frontend">🎨 Frontend Engineer</SelectItem>
                  <SelectItem value="Backend">⚙️ Backend Mage</SelectItem>
                  <SelectItem value="UI/UX Designer">📐 UI/UX Designer</SelectItem>
                  <SelectItem value="Researcher">📚 Researcher</SelectItem>
                  <SelectItem value="Presenter">🎤 Presenter / Pitch</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="member-id" className="text-xs font-medium">
                TaskNest User ID <span className="text-muted-foreground">(7-digit ID, optional)</span>
              </label>
              <Input
                id="member-id"
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                placeholder="e.g. 5567012"
                maxLength={7}
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsMemberModalOpen(false)}
                className="border-border hover:bg-secondary cursor-pointer"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                <Check className="size-4 mr-1" /> Add Member
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Task Modal */}
      <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-display">
              <Plus className="size-5 text-gold" /> Assign New Milestone / Task
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Define a deliverable for a teammate to complete and submit proof for.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddTask} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label htmlFor="task-title" className="text-xs font-medium">
                Task Title <span className="text-gold">*</span>
              </label>
              <Input
                id="task-title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Implement user authentication endpoint"
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-assignee" className="text-xs font-medium">
                Assignee
              </label>
              <Select value={taskAssignee || members[0]?.name || ""} onValueChange={setTaskAssignee}>
                <SelectTrigger id="task-assignee" className="border-border bg-surface-2 text-sm focus:ring-gold">
                  <SelectValue placeholder="Select team member" />
                </SelectTrigger>
                <SelectContent className="border-border bg-surface text-foreground">
                  {members.map((m) => (
                    <SelectItem key={m.nsnId + m.name} value={m.name}>
                      {m.name} ({m.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="task-xp" className="text-xs font-medium">
                XP Bounty
              </label>
              <Input
                id="task-xp"
                type="number"
                value={taskXp}
                onChange={(e) => setTaskXp(Number(e.target.value))}
                min={20}
                max={500}
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsTaskModalOpen(false)}
                className="border-border hover:bg-secondary cursor-pointer"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                Assign Task
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Submit Proof Modal */}
      <Dialog open={Boolean(proofTask)} onOpenChange={(o) => !o && setProofTask(null)}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-display">
              <Upload className="size-5 text-gold" /> Submit Deliverable Proof
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Attach proof of work for <strong>{proofTask?.title}</strong> so the team leader can verify it.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitProof} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Proof Format</label>
              <Select value={proofKind} onValueChange={(v) => setProofKind(v as ProofKind)}>
                <SelectTrigger className="border-border bg-surface-2 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border bg-surface text-foreground">
                  <SelectItem value="GitHub">GitHub PR / Commit</SelectItem>
                  <SelectItem value="Drive">Google Drive Link</SelectItem>
                  <SelectItem value="Image">Screenshot / Image</SelectItem>
                  <SelectItem value="PDF">PDF Document</SelectItem>
                  <SelectItem value="Video">Demo Video</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Proof Link or Filename</label>
              <Input
                value={proofLabel}
                onChange={(e) => setProofLabel(e.target.value)}
                placeholder="e.g. github.com/org/repo/pull/12 or demo.png"
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
                autoFocus
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setProofTask(null)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                Submit for Review
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Meeting Link Modal */}
      <Dialog open={isMeetingOpen} onOpenChange={setIsMeetingOpen}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-display">
              <Video className="size-5 text-gold" /> Squad Meeting Room
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Save a Google Meet, Zoom, or Jitsi link for your squad (leave blank to auto-generate a Jitsi room).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveMeeting} className="space-y-4 pt-2">
            <Input
              value={meetingDraft}
              onChange={(e) => setMeetingDraft(e.target.value)}
              placeholder={`https://meet.jit.si/tasknest-${project.id.slice(0, 8)}`}
              className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsMeetingOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer">
                Save Meeting Room
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
