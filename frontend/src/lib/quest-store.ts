// Central Verified Quest, Strict Daily Streak, and Boss Strike Engine

import { BACKEND_BASE } from "./api-config";
import { getAccessToken, getCurrentUser, saveCurrentUser, type AuthUser } from "./auth-store";
import { boss as defaultBoss, tasks as seedTasks, type Task, type VerificationMode } from "./nsn-data";
import { triggerReward } from "./rewards";

export const MIN_ACTIVE_SECONDS = 30;
export const MIN_PROOF_LENGTH = 10;

export type BossState = {
  hp: number;
  maxHp: number;
  strikes: number;
  defeated: boolean;
};

function getQuestsStorageKey(): string {
  const u = getCurrentUser();
  return `nsn_quests_v2_${(u.username || "guest").toLowerCase()}`;
}

function getBossStorageKey(): string {
  const u = getCurrentUser();
  return `nsn_boss_state_v1_${(u.username || "guest").toLowerCase()}`;
}

// ---------------- Date & 23:59 Countdown Utilities ----------------

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date: Date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

export function getSecondsUntilNextDay(now: Date = new Date()): number {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
}

export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

// ---------------- Strict Daily Streak Logic ----------------

export function getEffectiveStreak(user: AuthUser = getCurrentUser(), now: Date = new Date()): number {
  if (!user.lastStreakDate) return 0;
  const today = getLocalDateKey(now);
  const yesterday = getYesterdayDateKey(now);
  if (user.lastStreakDate === today || user.lastStreakDate === yesterday) {
    return Math.max(0, user.streak || 0);
  }
  return 0;
}

export function isStreakSecuredToday(user: AuthUser = getCurrentUser(), now: Date = new Date()): boolean {
  if (!user.lastStreakDate) return false;
  return user.lastStreakDate === getLocalDateKey(now);
}

export function getStreakStatus(user: AuthUser = getCurrentUser(), now: Date = new Date()) {
  const streak = getEffectiveStreak(user, now);
  const securedToday = isStreakSecuredToday(user, now);
  const secondsLeft = getSecondsUntilNextDay(now);
  return {
    streak,
    longestStreak: Math.max(streak, user.longestStreak || 0),
    lastStreakDate: user.lastStreakDate ?? null,
    securedToday,
    secondsLeft,
    countdownText: formatCountdown(secondsLeft),
  };
}

export function applyVerifiedProgress(params: {
  xp: number;
  gold: number;
  gems?: number;
  message: string;
  tasksCompleted?: number;
  focusMinutes?: number;
  skipAnalytics?: boolean;
}): { user: AuthUser; streakAwarded: boolean } {
  const current = getCurrentUser();
  const now = new Date();
  const today = getLocalDateKey(now);
  const yesterday = getYesterdayDateKey(now);

  let nextXp = (current.xp || 0) + params.xp;
  let nextLevel = current.level || 1;
  let nextXpToNext = current.xpToNext || 100;
  while (nextXp >= nextXpToNext) {
    nextXp -= nextXpToNext;
    nextLevel += 1;
    nextXpToNext = Math.round(nextXpToNext * 1.5);
  }

  let nextStreak = getEffectiveStreak(current, now);
  let nextLastDate = current.lastStreakDate ?? null;
  let streakAwarded = false;

  if (nextLastDate !== today) {
    if (nextLastDate === yesterday) {
      nextStreak = nextStreak + 1;
    } else {
      nextStreak = 1;
    }
    nextLastDate = today;
    streakAwarded = true;
  }

  const nextLongest = Math.max(current.longestStreak || 0, nextStreak);

  const updatedUser: AuthUser = {
    ...current,
    level: nextLevel,
    xp: nextXp,
    xpToNext: nextXpToNext,
    gold: Math.max(0, (current.gold || 0) + params.gold),
    gems: Math.max(0, (current.gems || 0) + (params.gems || 0)),
    streak: nextStreak,
    longestStreak: nextLongest,
    lastStreakDate: nextLastDate,
  };

  saveCurrentUser(updatedUser);

  const streakNote = streakAwarded
    ? ` · 🔥 +1 Daily Streak (${nextStreak}d)!`
    : ` · Today's streak already secured`;

  triggerReward(params.xp, params.gold, `${params.message}${streakNote}`);

  const token = getAccessToken();
  if (token) {
    fetch(`${BACKEND_BASE}/streaks/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ client_date: today }),
    })
      .then(() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("nsn_analytics_updated"));
        }
      })
      .catch(() => {});

    if (!params.skipAnalytics) {
      fetch(`${BACKEND_BASE}/analytics/record/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tasks_completed: params.tasksCompleted ?? 0,
          focus_minutes: params.focusMinutes ?? 0,
          xp_earned: params.xp,
          coins_earned: params.gold,
          client_date: today,
        }),
      })
        .then(() => {
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("nsn_analytics_updated"));
          }
        })
        .catch(() => {});
    }
  } else if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("nsn_analytics_updated"));
  }

  return { user: updatedUser, streakAwarded };
}

// ---------------- Quests Storage & Verification (Per-User Scoped) ----------------

export function getAllQuests(): Task[] {
  if (typeof window === "undefined") return seedTasks;
  try {
    const raw = localStorage.getItem(getQuestsStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw) as Task[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((q) => ({
          ...q,
          rewardClaimed: q.rewardClaimed ?? q.done,
          verificationMode: q.verificationMode ?? inferVerificationMode(q),
        }));
      }
    }
  } catch (e) {
    console.error("Failed to load quests:", e);
  }
  return seedTasks.map((t) => ({ ...t }));
}

function inferVerificationMode(q: Task): VerificationMode {
  if (q.id === "t1") return "first_quest";
  if (q.id === "t2" || q.tag === "Focus") return "focus_session";
  if (q.id === "t3" || q.tag === "Battle") return "boss_defeat";
  if (q.id === "t6" || q.tag === "Companion") return "pet_care";
  return "proof_work";
}

export function saveQuests(quests: Task[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(getQuestsStorageKey(), JSON.stringify(quests));
  window.dispatchEvent(new Event("nsn_tasks_updated"));
}

export function addCustomQuest(title: string, priority: Task["priority"]): Task {
  const newQuest: Task = {
    id: `task-${Date.now()}`,
    title: title.trim(),
    done: false,
    rewardClaimed: false,
    xp: priority === "high" ? 80 : priority === "medium" ? 50 : 30,
    gold: priority === "high" ? 90 : priority === "medium" ? 60 : 35,
    priority,
    due: "Today",
    tag: "Daily Quest",
    verificationMode: "proof_work",
    startedAt: null,
    completedAt: null,
    completedDate: null,
    proofText: null,
  };
  const current = getAllQuests();
  saveQuests([newQuest, ...current]);
  return newQuest;
}

export function startPersonalQuest(questId: string): { ok: boolean; error?: string } {
  const list = getAllQuests();
  const target = list.find((q) => q.id === questId);
  if (!target) return { ok: false, error: "Quest not found." };
  if (target.done || target.rewardClaimed) {
    return { ok: false, error: "This quest is already verified and locked." };
  }
  const mode = target.verificationMode ?? "proof_work";
  if (mode !== "proof_work") {
    return { ok: false, error: "This quest is verified by completing the in-app activity." };
  }
  if (!target.startedAt) {
    const updated = list.map((q) => (q.id === questId ? { ...q, startedAt: Date.now() } : q));
    saveQuests(updated);
  }
  return { ok: true };
}

export function getQuestSecondsRemaining(quest: Task, nowMs: number = Date.now()): number {
  if (!quest.startedAt) return MIN_ACTIVE_SECONDS;
  const elapsed = Math.floor((nowMs - quest.startedAt) / 1000);
  return Math.max(0, MIN_ACTIVE_SECONDS - elapsed);
}

export function verifyAndCompletePersonalQuest(
  questId: string,
  proofText: string
): { ok: boolean; error?: string; streakAwarded?: boolean } {
  const list = getAllQuests();
  const target = list.find((q) => q.id === questId);
  if (!target) return { ok: false, error: "Quest not found." };

  if (target.done || target.rewardClaimed) {
    return { ok: false, error: "Quest already completed and rewards claimed. It cannot be re-claimed." };
  }

  const mode = target.verificationMode ?? "proof_work";
  if (mode !== "proof_work") {
    return {
      ok: false,
      error: "Action quests can only be completed by performing the real activity (Focus, Boss Battle, or Pet Care).",
    };
  }

  if (!target.startedAt) {
    return { ok: false, error: "Start this quest first and spend time completing it before verifying." };
  }

  const remaining = getQuestSecondsRemaining(target);
  if (remaining > 0) {
    return {
      ok: false,
      error: `Keep working! Verification unlocks in ${remaining}s to ensure the quest was genuinely completed.`,
    };
  }

  const trimmedProof = proofText.trim();
  if (trimmedProof.length < MIN_PROOF_LENGTH) {
    return {
      ok: false,
      error: `Please enter real completion proof (at least ${MIN_PROOF_LENGTH} characters describing what you did).`,
    };
  }

  const now = new Date();
  const today = getLocalDateKey(now);

  let updated = list.map((q) =>
    q.id === questId
      ? {
          ...q,
          done: true,
          rewardClaimed: true,
          proofText: trimmedProof,
          completedAt: now.toISOString(),
          completedDate: today,
        }
      : q
  );

  const progressRes = applyVerifiedProgress({
    xp: target.xp,
    gold: target.gold,
    message: `Verified: ${target.title}`,
    tasksCompleted: 1,
  });

  grantBossStrikes(2, 25);

  updated = autoCompleteFirstQuest(updated, today, now.toISOString());
  saveQuests(updated);

  return { ok: true, streakAwarded: progressRes.streakAwarded };
}

export function completeActionQuest(
  mode: Exclude<VerificationMode, "proof_work" | "first_quest">,
  proofSummary: string
): { completedCount: number } {
  const list = getAllQuests();
  const now = new Date();
  const today = getLocalDateKey(now);

  const matching = list.filter(
    (q) => (q.verificationMode ?? inferVerificationMode(q)) === mode && !q.done && !q.rewardClaimed
  );

  if (matching.length === 0) {
    return { completedCount: 0 };
  }

  let totalXp = 0;
  let totalGold = 0;

  let updated = list.map((q) => {
    if ((q.verificationMode ?? inferVerificationMode(q)) === mode && !q.done && !q.rewardClaimed) {
      totalXp += q.xp;
      totalGold += q.gold;
      return {
        ...q,
        done: true,
        rewardClaimed: true,
        proofText: proofSummary,
        completedAt: now.toISOString(),
        completedDate: today,
      };
    }
    return q;
  });

  applyVerifiedProgress({
    xp: totalXp,
    gold: totalGold,
    message: `Quest Verified: ${matching[0]?.title || proofSummary}`,
    tasksCompleted: matching.length,
  });

  if (mode !== "boss_defeat") {
    grantBossStrikes(2, 25);
  }

  updated = autoCompleteFirstQuest(updated, today, now.toISOString());
  saveQuests(updated);

  return { completedCount: matching.length };
}

function autoCompleteFirstQuest(list: Task[], today: string, isoNow: string): Task[] {
  const firstQuest = list.find(
    (q) => (q.verificationMode ?? inferVerificationMode(q)) === "first_quest" && !q.done && !q.rewardClaimed
  );
  if (!firstQuest) return list;

  applyVerifiedProgress({
    xp: firstQuest.xp,
    gold: firstQuest.gold,
    message: `Onboarding Complete: ${firstQuest.title}`,
    tasksCompleted: 1,
  });

  return list.map((q) =>
    q.id === firstQuest.id
      ? {
          ...q,
          done: true,
          rewardClaimed: true,
          proofText: "Auto-verified by completing a real quest.",
          completedAt: isoNow,
          completedDate: today,
        }
      : q
  );
}

// ---------------- Boss Strike & HP Persistence (Per-User Scoped) ----------------

export function getBossState(): BossState {
  const initial: BossState = {
    hp: defaultBoss.hp,
    maxHp: defaultBoss.maxHp,
    strikes: 1,
    defeated: false,
  };
  if (typeof window === "undefined") return initial;
  try {
    const raw = localStorage.getItem(getBossStorageKey());
    if (raw) return JSON.parse(raw) as BossState;
  } catch (e) {
    console.error("Failed to read boss state:", e);
  }
  return initial;
}

export function saveBossState(state: BossState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(getBossStorageKey(), JSON.stringify(state));
  window.dispatchEvent(new Event("nsn_boss_updated"));
}

export function grantBossStrikes(strikesToAdd: number, passiveChipDamage: number = 0) {
  const state = getBossState();
  if (state.defeated) {
    saveBossState({ ...state, strikes: state.strikes + strikesToAdd });
    return;
  }
  const nextHp = passiveChipDamage > 0 ? Math.max(25, state.hp - passiveChipDamage) : state.hp;
  saveBossState({
    ...state,
    hp: nextHp,
    strikes: state.strikes + strikesToAdd,
  });
}

export function resetBossBattle(): BossState {
  const current = getBossState();
  const reset: BossState = {
    hp: defaultBoss.maxHp,
    maxHp: defaultBoss.maxHp,
    strikes: current.strikes,
    defeated: false,
  };
  saveBossState(reset);
  return reset;
}
