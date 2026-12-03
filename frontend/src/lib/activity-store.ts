import { BACKEND_BASE } from "./api-config";
import { getAccessToken, type AuthUser } from "./auth-store";
import type { Task } from "./nsn-data";
import { getLocalDateKey } from "./quest-store";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  notification_type: "quest" | "streak" | "pet" | "achievement" | "system" | string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  unread_count: number;
  notifications: NotificationItem[];
}

export type AnalyticsRange = "weekly" | "monthly" | "yearly";

export interface HeatmapDay {
  date: string;
  tasks_completed: number;
  focus_minutes: number;
  xp_earned: number;
  level_intensity: number;
}

export interface AnalyticsSummary {
  range: AnalyticsRange;
  heatmap: HeatmapDay[];
  focus_series: { label: string; mins: number }[];
  xp_series: { label: string; xp: number }[];
  total_focus_minutes: number;
  total_xp_in_range: number;
  task_counts: {
    completed: number;
    pending: number;
    overdue: number;
  };
  highlights: {
    level: number;
    total_xp: number;
    current_streak: number;
    longest_streak: number;
    focus_sessions: number;
    projects_count: number;
  };
}

export async function fetchNotifications(): Promise<NotificationsResponse> {
  const token = getAccessToken();
  if (!token) {
    return { unread_count: 0, notifications: [] };
  }
  try {
    const res = await fetch(`${BACKEND_BASE}/notifications/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      return { unread_count: 0, notifications: [] };
    }
    const data = (await res.json()) as NotificationsResponse;
    return {
      unread_count: Number(data.unread_count || 0),
      notifications: Array.isArray(data.notifications) ? data.notifications : [],
    };
  } catch {
    return { unread_count: 0, notifications: [] };
  }
}

export async function markNotificationRead(id?: string): Promise<boolean> {
  const token = getAccessToken();
  if (!token) return false;
  try {
    const res = await fetch(`${BACKEND_BASE}/notifications/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(id ? { id } : {}),
    });
    if (res.ok && typeof window !== "undefined") {
      window.dispatchEvent(new Event("nsn_notifications_updated"));
    }
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchAnalyticsSummary(
  range: AnalyticsRange = "weekly"
): Promise<AnalyticsSummary | null> {
  const token = getAccessToken();
  if (!token) return null;
  try {
    const clientDate = getLocalDateKey();
    const res = await fetch(
      `${BACKEND_BASE}/analytics/summary/?range=${encodeURIComponent(range)}&client_date=${encodeURIComponent(clientDate)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as AnalyticsSummary;
  } catch {
    return null;
  }
}

export function buildLocalAnalyticsFallback(
  range: AnalyticsRange,
  quests: Task[],
  user: AuthUser
): AnalyticsSummary {
  const now = new Date();
  const todayKey = getLocalDateKey(now);

  const completedQuests = quests.filter((q) => q.done);
  const pendingQuests = quests.filter((q) => !q.done);

  // Build 56-day heatmap purely from local completedDate fields
  const countsByDate = new Map<string, { tasks: number; xp: number }>();
  for (const q of completedQuests) {
    const key = q.completedDate || todayKey;
    const prev = countsByDate.get(key) || { tasks: 0, xp: 0 };
    countsByDate.set(key, { tasks: prev.tasks + 1, xp: prev.xp + (q.xp || 0) });
  }

  const heatmap: HeatmapDay[] = [];
  for (let i = 55; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = getLocalDateKey(d);
    const entry = countsByDate.get(key) || { tasks: 0, xp: 0 };
    heatmap.push({
      date: key,
      tasks_completed: entry.tasks,
      focus_minutes: 0,
      xp_earned: entry.xp,
      level_intensity: Math.min(4, entry.tasks),
    });
  }

  let focusSeries: { label: string; mins: number }[] = [];
  let xpSeries: { label: string; xp: number }[] = [];
  let cumulativeXp = 0;

  if (range === "monthly") {
    for (let w = 0; w < 4; w += 1) {
      let weekXp = 0;
      for (let dOff = 0; dOff < 7; dOff += 1) {
        const idx = 28 + w * 7 + dOff;
        weekXp += heatmap[idx]?.xp_earned || 0;
      }
      cumulativeXp += weekXp;
      focusSeries.push({ label: `Week ${w + 1}`, mins: 0 });
      xpSeries.push({ label: `W${w + 1}`, xp: cumulativeXp });
    }
  } else if (range === "yearly") {
    const qXp = [0, 0, 0, 0];
    for (const h of heatmap) {
      const m = Number(h.date.slice(5, 7)) - 1;
      const qIdx = Math.max(0, Math.min(3, Math.floor(m / 3)));
      qXp[qIdx] = (qXp[qIdx] ?? 0) + h.xp_earned;
    }
    cumulativeXp = 0;
    focusSeries = [1, 2, 3, 4].map((q) => ({ label: `Q${q}`, mins: 0 }));
    xpSeries = qXp.map((val, idx) => {
      cumulativeXp += val;
      return { label: `Q${idx + 1}`, xp: cumulativeXp };
    });
  } else {
    const weekdayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short" });
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = getLocalDateKey(d);
      const entry = countsByDate.get(key) || { tasks: 0, xp: 0 };
      cumulativeXp += entry.xp;
      const label = weekdayFmt.format(d);
      focusSeries.push({ label, mins: 0 });
      xpSeries.push({ label, xp: cumulativeXp });
    }
  }

  return {
    range,
    heatmap,
    focus_series: focusSeries,
    xp_series: xpSeries,
    total_focus_minutes: 0,
    total_xp_in_range: cumulativeXp,
    task_counts: {
      completed: completedQuests.length,
      pending: pendingQuests.length,
      overdue: 0,
    },
    highlights: {
      level: user.level || 1,
      total_xp: user.xp || 0,
      current_streak: user.streak || 0,
      longest_streak: user.longestStreak || 0,
      focus_sessions: 0,
      projects_count: 0,
    },
  };
}
