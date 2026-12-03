// Central Authentication & User State Store
// Integrates directly with Django REST Framework backend (configured via VITE_API_URL)

import { BACKEND_BASE } from "./api-config";
import cyberWarriorImg from "@/assets/avatars/cyber-warrior.png";
import spaceRangerImg from "@/assets/avatars/space-ranger.png";
import shadowNinjaImg from "@/assets/avatars/shadow-ninja.png";
import arcaneScholarImg from "@/assets/avatars/arcane-scholar.png";
import techEngineerImg from "@/assets/avatars/tech-engineer.png";

import petDragonImg from "@/assets/pets/dragon.png";
import petFoxImg from "@/assets/pets/fox.png";
import petCatImg from "@/assets/pets/cat.png";
import petOwlImg from "@/assets/pets/owl.png";
import petRobotImg from "@/assets/pets/robot.png";

export const AVATAR_OPTIONS = [
  { id: "cyber-warrior", name: "Cyber Warrior", src: cyberWarriorImg },
  { id: "space-ranger", name: "Space Ranger", src: spaceRangerImg },
  { id: "shadow-ninja", name: "Shadow Ninja", src: shadowNinjaImg },
  { id: "arcane-scholar", name: "Arcane Scholar", src: arcaneScholarImg },
  { id: "tech-engineer", name: "Tech Engineer", src: techEngineerImg },
];

export const PET_OPTIONS = [
  { id: "dragon", name: "Cosmic Dragon", species: "Dragon", src: petDragonImg },
  { id: "fox", name: "Spirit Fox", species: "Fox", src: petFoxImg },
  { id: "cat", name: "Neon Cat", species: "Cat", src: petCatImg },
  { id: "owl", name: "Wise Owl", species: "Owl", src: petOwlImg },
  { id: "robot", name: "Cyber Droid", species: "Robot", src: petRobotImg },
];

export function getAvatarImage(id?: string): string {
  const found = AVATAR_OPTIONS.find((a) => a.id === id);
  return found ? found.src : cyberWarriorImg;
}

export function getPetImage(id?: string): string {
  const found = PET_OPTIONS.find((p) => p.id === id);
  return found ? found.src : petDragonImg;
}

export type AuthUser = {
  username: string;
  name: string;
  email: string;
  nsnId: string;
  title: string;
  bio?: string;
  level: number;
  xp: number;
  xpToNext: number;
  gold: number;
  gems: number;
  streak: number;
  longestStreak?: number;
  lastStreakDate?: string | null;
  avatarId: string;
  petSpecies: string;
  petName: string;
  theme: string;
  initials: string;
};

export const DEFAULT_USER: AuthUser = {
  username: "guest",
  name: "Adventurer",
  email: "",
  nsnId: "0000000",
  title: "Challenger",
  bio: "Leveling up daily through deep focus and relentless execution.",
  level: 1,
  xp: 0,
  xpToNext: 100,
  gold: 100,
  gems: 10,
  streak: 0,
  longestStreak: 0,
  lastStreakDate: null,
  avatarId: "cyber-warrior",
  petSpecies: "dragon",
  petName: "Cosmic Dragon",
  theme: "Gothic Noir",
  initials: "AD",
};

const STORAGE_KEY = "nsn_current_user";
const TOKEN_KEY = "nsn_access_token";

export function getCurrentUser(): AuthUser {
  if (typeof window === "undefined") return DEFAULT_USER;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuthUser;
      if (parsed.lastStreakDate === undefined) {
        return {
          ...parsed,
          streak: 0,
          longestStreak: parsed.longestStreak ?? 0,
          lastStreakDate: null,
        };
      }
      return parsed;
    }
  } catch (e) {
    console.error("Failed to parse user from storage:", e);
  }
  return DEFAULT_USER;
}

export function saveCurrentUser(user: AuthUser) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("nsn_user_updated"));
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeAccessToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("nsn_user_updated"));
}

async function hydrateUserFromBackend(accessToken: string, fallbackUsername: string): Promise<AuthUser | null> {
  const now = new Date();
  const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const [profileRes, streakRes, xpRes] = await Promise.all([
    fetch(`${BACKEND_BASE}/auth/profile/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),
    fetch(`${BACKEND_BASE}/streaks/?client_date=${localDate}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).catch(() => null),
    fetch(`${BACKEND_BASE}/xp/stats/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }).catch(() => null),
  ]);

  if (!profileRes.ok) return null;
  const profileData = await profileRes.json();

  let backendStreak = 0;
  let backendLongest = 0;
  let backendLastDate: string | null = null;
  if (streakRes && streakRes.ok) {
    const sData = await streakRes.json();
    backendStreak = sData.current_streak ?? 0;
    backendLongest = sData.longest_streak ?? 0;
    backendLastDate = sData.last_active_date ?? null;
  }

  let backendLevel = 1;
  let backendXp = 0;
  let backendXpNext = 100;
  let backendGold = 100;
  let backendGems = 10;
  if (xpRes && xpRes.ok) {
    const xData = await xpRes.json();
    backendLevel = xData.level ?? 1;
    backendXp = xData.current_xp ?? 0;
    backendXpNext = xData.xp_needed ?? 100;
    backendGold = xData.coins ?? 100;
    backendGems = xData.gems ?? 10;
  }

  const realUsername = profileData.username || fallbackUsername;
  const displayName = profileData.display_name || realUsername;

  const userObj: AuthUser = {
    username: realUsername,
    name: displayName,
    email: profileData.email || `${realUsername}@tasknest.app`,
    nsnId: profileData.nsn_id || Math.floor(1000000 + Math.random() * 9000000).toString(),
    title: profileData.title || "Challenger",
    bio: profileData.bio || "Leveling up daily through deep focus and relentless execution.",
    level: backendLevel,
    xp: backendXp,
    xpToNext: backendXpNext,
    gold: backendGold,
    gems: backendGems,
    streak: backendStreak,
    longestStreak: backendLongest,
    lastStreakDate: backendLastDate,
    avatarId: profileData.avatar_preset || "cyber-warrior",
    petSpecies: profileData.pet_species || "dragon",
    petName: profileData.pet_name || "Cosmic Dragon",
    theme: profileData.theme_preference || "Gothic Noir",
    initials: displayName.slice(0, 2).toUpperCase(),
  };

  saveCurrentUser(userObj);
  return userObj;
}

/**
 * Login user against Django backend (username or 7-digit TaskNest ID)
 */
export async function loginUser(credentials: {
  username: string;
  password: string;
}): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
  try {
    const res = await fetch(`${BACKEND_BASE}/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setAccessToken(data.access);

      try {
        const hydrated = await hydrateUserFromBackend(data.access, credentials.username);
        if (hydrated) {
          return { success: true, user: hydrated };
        }
      } catch (err) {
        console.warn("Could not fetch profile:", err);
      }
    }

    if (res.status === 401 || res.status === 400) {
      return {
        success: false,
        error: "Account not found or password incorrect. Please create an account first.",
      };
    }

    return {
      success: false,
      error: "Unable to verify credentials with server. Please try again.",
    };
  } catch (err) {
    console.warn("Backend auth fetch failed:", err);
    return {
      success: false,
      error: "Cannot reach the TaskNest server. Make sure the backend is running on port 8000.",
    };
  }
}

/**
 * Register user in Django backend and save character & pet choice
 */
export async function registerUser(details: {
  username: string;
  email: string;
  password: string;
  avatarId: string;
  petSpecies: string;
  petName?: string;
  theme?: string;
}): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
  try {
    const res = await fetch(`${BACKEND_BASE}/auth/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: details.username,
        email: details.email,
        password: details.password,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const firstErr =
        data?.username?.[0] ||
        data?.email?.[0] ||
        data?.password?.[0] ||
        data?.detail ||
        "Registration failed. Try a different username or a password of at least 6 characters.";
      return { success: false, error: firstErr };
    }

    const access = data.tokens?.access;
    if (access) {
      setAccessToken(access);
      const petObj = PET_OPTIONS.find((p) => p.id === details.petSpecies) ?? PET_OPTIONS[0];
      const chosenPetName = details.petName?.trim() || (petObj ? petObj.name : "Cosmic Dragon");

      await fetch(`${BACKEND_BASE}/auth/profile/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access}`,
        },
        body: JSON.stringify({
          display_name: details.username,
          avatar_preset: details.avatarId,
          pet_species: details.petSpecies,
          pet_name: chosenPetName,
          theme_preference: details.theme || "Gothic Noir",
        }),
      }).catch((e) => console.warn("Profile patch warning:", e));

      const hydrated = await hydrateUserFromBackend(access, details.username);
      if (hydrated) {
        return { success: true, user: hydrated };
      }
    }

    return { success: false, error: "Could not complete registration." };
  } catch (err) {
    console.warn("Backend register API unreachable:", err);
    return {
      success: false,
      error: "Cannot reach the TaskNest server. Make sure the backend is running on port 8000.",
    };
  }
}

export async function updateProfileOnBackend(updates: {
  display_name?: string;
  title?: string;
  bio?: string;
  avatar_preset?: string;
  pet_species?: string;
  pet_name?: string;
  theme_preference?: string;
  email?: string;
  sound_enabled?: boolean;
}) {
  const token = getAccessToken();
  if (!token) return;
  try {
    await fetch(`${BACKEND_BASE}/auth/profile/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });
  } catch (e) {
    console.warn("Failed to sync profile update to server:", e);
  }
}
