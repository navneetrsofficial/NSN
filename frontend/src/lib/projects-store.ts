// Real Per-User Projects Store connected to Django REST Framework (/api/v1/social/projects/)
// Zero hardcoded global demo projects are leaked to new or incognito users.

import { BACKEND_BASE } from "./api-config";
import { getAccessToken, getCurrentUser } from "./auth-store";
import type { ProofKind, Project, ProjectTask } from "./nsn-data";

export type ProjectKind = "Hackathon" | "Startup" | "Project" | "Coursework";

export type WorkspaceActivityItem = {
  who: string;
  what: string;
  when: string;
};

export type ProjectDetailData = Project & {
  meetingLink?: string;
  ownerUsername?: string;
  chat?: { id?: string; who: string; text: string; when: string }[];
  activity?: WorkspaceActivityItem[];
};

function authHeaders() {
  const token = getAccessToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchProjectsAndActivity(): Promise<{
  projects: ProjectDetailData[];
  activity: WorkspaceActivityItem[];
  requiresAuth?: boolean;
}> {
  const token = getAccessToken();
  if (!token) {
    return { projects: getLocalFallbackProjects(), activity: [], requiresAuth: true };
  }

  const res = await fetch(`${BACKEND_BASE}/social/projects/`, {
    headers: authHeaders(),
  });
  if (!res.ok) {
    if (res.status === 401) {
      return { projects: [], activity: [], requiresAuth: true };
    }
    throw new Error("Failed to load projects.");
  }
  const data = await res.json();
  return {
    projects: data.projects || [],
    activity: data.activity || [],
  };
}

export async function createNewProjectApi(params: {
  name: string;
  kind: ProjectKind;
  about: string;
}): Promise<ProjectDetailData> {
  const token = getAccessToken();
  if (!token) {
    return createLocalFallbackProject(params);
  }

  const res = await fetch(`${BACKEND_BASE}/social/projects/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || "Failed to create project.");
  }
  window.dispatchEvent(new Event("nsn_projects_updated"));
  return await res.json();
}

export async function fetchProjectDetailApi(projectId: string): Promise<ProjectDetailData | null> {
  const token = getAccessToken();
  if (!token) {
    return getLocalFallbackProjects().find((p) => p.id === projectId) || null;
  }

  const res = await fetch(`${BACKEND_BASE}/social/projects/${projectId}/`, {
    headers: authHeaders(),
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function addProjectMemberApi(
  projectId: string,
  member: { name: string; role: string; nsnId?: string }
): Promise<ProjectDetailData> {
  const res = await fetch(`${BACKEND_BASE}/social/projects/${projectId}/members/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(member),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not add member.");
  window.dispatchEvent(new Event("nsn_projects_updated"));
  return data;
}

export async function addProjectTaskApi(
  projectId: string,
  task: { title: string; assignee: string; xp: number }
): Promise<ProjectDetailData> {
  const res = await fetch(`${BACKEND_BASE}/social/projects/${projectId}/tasks/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(task),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not assign task.");
  window.dispatchEvent(new Event("nsn_projects_updated"));
  return data;
}

export async function submitTaskProofApi(
  projectId: string,
  taskId: string,
  proof: { kind: ProofKind; label: string }
): Promise<ProjectDetailData> {
  const res = await fetch(`${BACKEND_BASE}/social/projects/${projectId}/tasks/${taskId}/submit_proof/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(proof),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not submit proof.");
  return data;
}

export async function reviewProjectTaskApi(
  projectId: string,
  taskId: string,
  status: ProjectTask["status"]
): Promise<ProjectDetailData> {
  const res = await fetch(`${BACKEND_BASE}/social/projects/${projectId}/tasks/${taskId}/review/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not review task.");
  window.dispatchEvent(new Event("nsn_projects_updated"));
  return data;
}

export async function sendProjectChatApi(
  projectId: string,
  text: string
): Promise<ProjectDetailData> {
  const res = await fetch(`${BACKEND_BASE}/social/projects/${projectId}/chat/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ text }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not send message.");
  return data;
}

export async function updateProjectMeetingApi(
  projectId: string,
  meetingLink: string
): Promise<ProjectDetailData> {
  const res = await fetch(`${BACKEND_BASE}/social/projects/${projectId}/`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ meetingLink }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not update meeting link.");
  return data;
}

// Local-only per-user fallback if unauthenticated
function getLocalKey(): string {
  const u = getCurrentUser();
  return `nsn_projects_v2_${(u.username || "guest").toLowerCase()}`;
}

function getLocalFallbackProjects(): ProjectDetailData[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(getLocalKey());
    if (raw) return JSON.parse(raw);
  } catch {
    return [];
  }
  return [];
}

function createLocalFallbackProject(params: {
  name: string;
  kind: ProjectKind;
  about: string;
}): ProjectDetailData {
  const u = getCurrentUser();
  const newProj: ProjectDetailData = {
    id: `local-${Date.now()}`,
    name: params.name,
    kind: params.kind,
    about: params.about,
    progress: 0,
    members: [
      {
        name: u.name || u.username,
        role: "Leader",
        initials: (u.initials || "AD").toUpperCase(),
        nsnId: u.nsnId,
      },
    ],
    tasks: [],
    chat: [],
    activity: [],
  };
  const existing = getLocalFallbackProjects();
  if (typeof window !== "undefined") {
    localStorage.setItem(getLocalKey(), JSON.stringify([newProj, ...existing]));
    window.dispatchEvent(new Event("nsn_projects_updated"));
  }
  return newProj;
}
