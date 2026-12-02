// Central Authentication & User State Store
// Integrates directly with Django REST Framework backend on http://localhost:8000/api/v1/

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
  username: "navneet",
  name: "Navneet Sharma",
  email: "navneet@nsn.realm",
  nsnId: "4857291",
  title: "New Challenger",
  level: 1,
  xp: 20,
  xpToNext: 100,
  gold: 250,
  gems: 12,
  streak: 0,
  longestStreak: 0,
  lastStreakDate: null,
  avatarId: "cyber-warrior",
  petSpecies: "dragon",
  petName: "Baby Dragon",
  theme: "gothic-noir",
  initials: "NS",
};

const STORAGE_KEY = "nsn_current_user";
const TOKEN_KEY = "nsn_access_token";
const BACKEND_BASE = "http://localhost:8000/api/v1";

export function getCurrentUser(): AuthUser {
  if (typeof window === "undefined") return DEFAULT_USER;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuthUser;
      // Migrate legacy users that lacked strict lastStreakDate tracking so glitched streaks don't carry over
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
}

/**
 * Login user against Django backend
 */
export async function loginUser(credentials: { username: string; password: string }): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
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

      // Fetch user profile, XP stats, and streak from backend
      try {
        const profileRes = await fetch(`${BACKEND_BASE}/auth/profile/`, {
          headers: { Authorization: `Bearer ${data.access}` },
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          const now = new Date();
          const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

          let backendStreak = 0;
          let backendLongest = 0;
          let backendLastDate: string | null = null;
          let backendLevel = 1;
          let backendXp = 20;
          let backendXpNext = 100;
          let backendGold = 250;
          let backendGems = 12;

          try {
            const [streakRes, xpRes] = await Promise.all([
              fetch(`${BACKEND_BASE}/streaks/?client_date=${localDate}`, {
                headers: { Authorization: `Bearer ${data.access}` },
              }),
              fetch(`${BACKEND_BASE}/xp/`, {
                headers: { Authorization: `Bearer ${data.access}` },
              }),
            ]);
            if (streakRes.ok) {
              const sData = await streakRes.json();
              backendStreak = sData.current_streak ?? 0;
              backendLongest = sData.longest_streak ?? 0;
              backendLastDate = sData.last_active_date ?? null;
            }
            if (xpRes.ok) {
              const xData = await xpRes.json();
              backendLevel = xData.level ?? 1;
              backendXp = xData.current_xp ?? 20;
              backendXpNext = xData.xp_needed ?? 100;
              backendGold = xData.coins ?? 250;
              backendGems = xData.gems ?? 12;
            }
          } catch (syncErr) {
            console.warn("Could not sync xp/streak on login:", syncErr);
          }

          const existingLocal = getCurrentUser();
          const isSameUser = existingLocal.username.toLowerCase() === credentials.username.toLowerCase();

          const userObj: AuthUser = {
            username: credentials.username,
            name: profileData.display_name || credentials.username,
            email: `${credentials.username}@nsn.realm`,
            nsnId: isSameUser ? existingLocal.nsnId : Math.floor(1000000 + Math.random() * 9000000).toString(),
            title: profileData.title || "Vanguard",
            level: backendLevel,
            xp: backendXp,
            xpToNext: backendXpNext,
            gold: backendGold,
            gems: backendGems,
            streak: backendStreak,
            longestStreak: backendLongest,
            lastStreakDate: backendLastDate,
            avatarId: profileData.avatar_preset || "cyber-warrior",
            petSpecies: isSameUser ? existingLocal.petSpecies : "dragon",
            petName: isSameUser ? existingLocal.petName : "Ignis",
            theme: profileData.theme_preference || "gothic-noir",
            initials: (credentials.username.slice(0, 2)).toUpperCase(),
          };
          saveCurrentUser(userObj);
          return { success: true, user: userObj };
        }
      } catch (err) {
        console.warn("Could not fetch profile, using fallback:", err);
      }

      // If profile endpoint didn't respond, synthesize based on username
      const localUser = getCurrentUser();
      const updatedUser: AuthUser = {
        ...localUser,
        username: credentials.username,
        name: credentials.username,
      };
      saveCurrentUser(updatedUser);
      return { success: true, user: updatedUser };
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
    // If backend is unreachable, check if user exists in local storage
    console.warn("Backend auth fetch failed, checking local credentials:", err);
    const existing = getCurrentUser();
    if (existing && existing.username.toLowerCase() === credentials.username.toLowerCase()) {
      return { success: true, user: existing };
    }
    return {
      success: false,
      error: "Account not found. Please create an account first to begin your adventure.",
    };
  }
}

/**
 * Register user in Django backend and save character choice
 */
export async function registerUser(details: {
  username: string;
  email: string;
  password?: string;
  avatarId: string;
  petSpecies: string;
  petName?: string;
  theme?: string;
}): Promise<{ success: boolean; error?: string; user?: AuthUser }> {
  try {
    const password = details.password || "NsnSecure2026!";
    const res = await fetch(`${BACKEND_BASE}/auth/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: details.username,
        email: details.email,
        password: password,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.tokens?.access) {
        setAccessToken(data.tokens.access);
      }

      // Update profile with avatar & theme
      try {
        await fetch(`${BACKEND_BASE}/auth/profile/`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.tokens?.access}`,
          },
          body: JSON.stringify({
            display_name: details.username,
            avatar_preset: details.avatarId,
            theme_preference: details.theme || "gothic-noir",
          }),
        });
      } catch (e) {
        console.warn("Failed to patch profile on backend:", e);
      }
    }
  } catch (err) {
    console.warn("Backend register API unreachable, continuing with local registration:", err);
  }

  // Create active user with selected attributes
  const petObj = PET_OPTIONS.find((p) => p.id === details.petSpecies) ?? PET_OPTIONS[0];
  const newUser: AuthUser = {
    username: details.username,
    name: details.username,
    email: details.email,
    nsnId: Math.floor(1000000 + Math.random() * 9000000).toString(),
    title: "Challenger",
    level: 1,
    xp: 20,
    xpToNext: 100,
    gold: 250,
    gems: 12,
    streak: 0,
    longestStreak: 0,
    lastStreakDate: null,
    avatarId: details.avatarId,
    petSpecies: details.petSpecies,
    petName: details.petName || (petObj ? petObj.name : "Companion"),
    theme: details.theme || "gothic-noir",
    initials: details.username.slice(0, 2).toUpperCase(),
  };

  saveCurrentUser(newUser);
  return { success: true, user: newUser };
}
