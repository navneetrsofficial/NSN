// Real Friends, User Search, and Teams API Client

import { BACKEND_BASE } from "./api-config";
import { getAccessToken } from "./auth-store";

export type FriendEntry = {
  id: string;
  username: string;
  name: string;
  nsnId: string;
  title: string;
  status: string;
  avatarId?: string;
};

export type IncomingFriendRequest = {
  id: string;
  username: string;
  name: string;
  nsnId: string;
  title: string;
};

export type OutgoingFriendRequest = {
  id: string;
  username: string;
  name: string;
  nsnId: string;
};

export type SearchedUser = {
  username: string;
  name: string;
  nsnId: string;
  title: string;
  avatarId: string;
};

export type TeamData = {
  id: string;
  name: string;
  purpose: string;
  description: string;
  role: string;
  membersCount: number;
  members: { id?: string; name: string; role: string; initials: string; nsnId: string }[];
};

function authHeaders() {
  const token = getAccessToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function searchUsersApi(query: string): Promise<SearchedUser[]> {
  if (!getAccessToken() || !query.trim()) return [];
  const res = await fetch(
    `${BACKEND_BASE}/social/users/search/?q=${encodeURIComponent(query.trim())}`,
    { headers: authHeaders() }
  );
  if (!res.ok) return [];
  return await res.json();
}

export async function fetchFriendsDataApi(): Promise<{
  myNsnId?: string;
  friends: FriendEntry[];
  incomingRequests: IncomingFriendRequest[];
  outgoingRequests: OutgoingFriendRequest[];
  requiresAuth?: boolean;
}> {
  if (!getAccessToken()) {
    return { friends: [], incomingRequests: [], outgoingRequests: [], requiresAuth: true };
  }
  const res = await fetch(`${BACKEND_BASE}/social/friends/`, {
    headers: authHeaders(),
  });
  if (!res.ok) {
    if (res.status === 401) {
      return { friends: [], incomingRequests: [], outgoingRequests: [], requiresAuth: true };
    }
    throw new Error("Failed to load friends.");
  }
  return await res.json();
}

export async function sendFriendRequestApi(query: string): Promise<{ status: string; message: string }> {
  const res = await fetch(`${BACKEND_BASE}/social/friends/request/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ query }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not send friend request.");
  return data;
}

export async function respondFriendRequestApi(
  requestId: string,
  action: "accept" | "reject"
): Promise<{ status: string; message: string }> {
  const res = await fetch(`${BACKEND_BASE}/social/friends/requests/${requestId}/${action}/`, {
    method: "POST",
    headers: authHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Could not ${action} request.`);
  return data;
}

export async function removeFriendApi(nsnId: string): Promise<void> {
  const res = await fetch(`${BACKEND_BASE}/social/friends/${nsnId}/`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to remove friend.");
}

export async function fetchTeamsDataApi(): Promise<{
  teams: TeamData[];
  activity: { who: string; what: string; when: string }[];
  requiresAuth?: boolean;
}> {
  if (!getAccessToken()) {
    return { teams: [], activity: [], requiresAuth: true };
  }
  const res = await fetch(`${BACKEND_BASE}/social/teams/`, {
    headers: authHeaders(),
  });
  if (!res.ok) {
    if (res.status === 401) return { teams: [], activity: [], requiresAuth: true };
    throw new Error("Failed to load teams.");
  }
  return await res.json();
}

export async function createTeamApi(params: {
  name: string;
  purpose: string;
  description: string;
}): Promise<TeamData> {
  const res = await fetch(`${BACKEND_BASE}/social/teams/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(params),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not create team.");
  return data;
}

export async function addTeamMemberApi(
  teamId: string,
  member: { username: string; role: string }
) {
  const res = await fetch(`${BACKEND_BASE}/social/teams/${teamId}/members/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(member),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not add member to team.");
  return data;
}
