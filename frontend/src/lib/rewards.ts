// Web Audio Sound Synthesizer & Reward Effects (Pure browser Web Audio API — zero dependencies)

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

if (typeof window !== "undefined") {
  const storedSound = localStorage.getItem("nsn_sound_enabled");
  if (storedSound !== null) {
    soundEnabled = storedSound === "true";
  }
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (typeof window !== "undefined") {
    localStorage.setItem("nsn_sound_enabled", String(enabled));
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !soundEnabled) return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a pleasant sparkling reward chime when a quest is completed
 */
export function playQuestCompleteSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Harmonic arpeggio: C5, E5, G5, C6 with warm sine waves
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.65);
    });
  } catch (err) {
    console.debug("Audio play skipped:", err);
  }
}

/**
 * Play a punchy impactful sound when attacking the boss
 */
export function playBossHitSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.25);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  } catch (err) {
    console.debug("Audio play skipped:", err);
  }
}

/**
 * Play a subtle sleek UI button click
 */
export function playClickSound() {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  } catch (err) {
    console.debug("Audio play skipped:", err);
  }
}

export function playAudioEffect(kind: "chime" | "hit" | "click") {
  if (kind === "hit") playBossHitSound();
  else if (kind === "click") playClickSound();
  else playQuestCompleteSound();
}

export type RewardPopup = {
  id: string;
  xp: number;
  gold: number;
  message?: string | undefined;
};

// Global listener for reward popups
type RewardListener = (reward: RewardPopup) => void;
const listeners = new Set<RewardListener>();

export function triggerReward(xp: number, gold: number, message?: string | undefined) {
  playQuestCompleteSound();
  const reward: RewardPopup = {
    id: Math.random().toString(36).slice(2),
    xp,
    gold,
    message,
  };
  listeners.forEach((fn) => fn(reward));
}

export function awardRewards(params: { xp: number; gold: number; message?: string | undefined }) {
  triggerReward(params.xp, params.gold, params.message);
  try {
    const raw = localStorage.getItem("nsn_current_user");
    if (raw) {
      const u = JSON.parse(raw);
      u.xp = (u.xp || 0) + params.xp;
      u.gold = (u.gold || 0) + params.gold;
      while (u.xp >= (u.xpToNext || 100)) {
        u.level = (u.level || 1) + 1;
        u.xp = u.xp - (u.xpToNext || 100);
        u.xpToNext = Math.round((u.xpToNext || 100) * 1.5);
      }
      localStorage.setItem("nsn_current_user", JSON.stringify(u));
      window.dispatchEvent(new Event("nsn_user_updated"));
    }
  } catch (e) {
    console.error("Failed to update user rewards:", e);
  }
}

export function subscribeRewards(fn: RewardListener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
