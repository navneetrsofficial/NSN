import { projects as defaultProjects, type Project, type Member, type ProjectTask } from "./nsn-data";
import { getCurrentUser } from "./auth-store";

const CUSTOM_PROJECTS_KEY = "nsn_custom_projects";

export type ProjectKind = "Hackathon" | "Startup" | "Personal Project" | "Coursework";

export function getCustomProjects(): Project[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_PROJECTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load custom projects:", err);
  }
  return [];
}

export function saveCustomProjects(projects: Project[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CUSTOM_PROJECTS_KEY, JSON.stringify(projects));
  window.dispatchEvent(new Event("nsn_projects_updated"));
}

export function getAllProjects(): Project[] {
  const custom = getCustomProjects();
  // Return custom projects first, then default projects (filtering out any overridden ids)
  const customIds = new Set(custom.map((p) => p.id));
  const remainingDefaults = defaultProjects.filter((p) => !customIds.has(p.id));
  return [...custom, ...remainingDefaults];
}

export function getProjectById(id: string): Project | undefined {
  const all = getAllProjects();
  return all.find((p) => p.id === id);
}

export function createNewProject(params: {
  name: string;
  kind: ProjectKind;
  about: string;
}): Project {
  const currentUser = getCurrentUser();
  const idSlug = params.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const id = `${idSlug || "project"}-${Date.now().toString().slice(-4)}`;

  const leaderMember: Member = {
    name: currentUser.name || "Navneet",
    role: "Leader",
    initials: currentUser.initials || "NS",
    nsnId: currentUser.nsnId || "4857291",
  };

  const newProject: Project = {
    id,
    name: params.name.trim(),
    kind: params.kind,
    about: params.about.trim() || `Workspace for ${params.name}. Collaborate and verify team milestones.`,
    progress: 0,
    members: [leaderMember],
    tasks: [],
  };

  const custom = getCustomProjects();
  saveCustomProjects([newProject, ...custom]);

  return newProject;
}

export function addMemberToProject(
  projectId: string,
  member: { name: string; role: string; nsnId?: string | undefined }
): boolean {
  const custom = getCustomProjects();
  const existingCustomIdx = custom.findIndex((p) => p.id === projectId);

  const initials = member.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "MB";

  const newMember: Member = {
    name: member.name,
    role: member.role || "Member",
    initials,
    nsnId: member.nsnId || Math.floor(1000000 + Math.random() * 9000000).toString(),
  };

  if (existingCustomIdx >= 0 && custom[existingCustomIdx]) {
    custom[existingCustomIdx]!.members.push(newMember);
    saveCustomProjects(custom);
    return true;
  }

  // If it's a default project being customized for the first time
  const defaultProj = defaultProjects.find((p) => p.id === projectId);
  if (defaultProj) {
    const updatedProject: Project = {
      ...defaultProj,
      members: [...defaultProj.members, newMember],
    };
    saveCustomProjects([updatedProject, ...custom]);
    return true;
  }

  return false;
}

export function addTaskToProject(
  projectId: string,
  task: { title: string; assignee: string; xp: number }
): boolean {
  const custom = getCustomProjects();
  const existingCustomIdx = custom.findIndex((p) => p.id === projectId);

  const newTask: ProjectTask = {
    id: `pt-${Date.now().toString().slice(-5)}`,
    title: task.title,
    assignee: task.assignee,
    status: "todo",
    xp: task.xp || 50,
  };

  if (existingCustomIdx >= 0 && custom[existingCustomIdx]) {
    custom[existingCustomIdx]!.tasks.push(newTask);
    saveCustomProjects(custom);
    return true;
  }

  const defaultProj = defaultProjects.find((p) => p.id === projectId);
  if (defaultProj) {
    const updatedProject: Project = {
      ...defaultProj,
      tasks: [...defaultProj.tasks, newTask],
    };
    saveCustomProjects([updatedProject, ...custom]);
    return true;
  }

  return false;
}
