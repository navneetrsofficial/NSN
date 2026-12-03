import { createFileRoute, Link } from "@tanstack/react-router";
import { CloudRain, Music, Pause, Play, RotateCcw, Sparkles, X, Volume2, VolumeX, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import focusRoom from "@/assets/focus-room.jpg";
import { BACKEND_BASE } from "@/lib/api-config";
import { getAccessToken, getCurrentUser } from "@/lib/auth-store";
import { applyVerifiedProgress, completeActionQuest, getLocalDateKey } from "@/lib/quest-store";
import { playClickSound } from "@/lib/rewards";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus Mode — TaskNest" },
      {
        name: "description",
        content:
          "A fullscreen, distraction-free focus timer with atmospheres. Every session earns XP and Pet XP.",
      },
      { property: "og:title", content: "Focus Mode — TaskNest" },
      { property: "og:description", content: "Stay focused. Build your dreams." },
    ],
  }),
  component: FocusPage,
});

const atmospheres = [
  { name: "Rainy Cafe", detail: "Atmosphere", icon: CloudRain },
  { name: "Focus Music", detail: "Sound", icon: Music },
  { name: "Pet Synergy", detail: "+15 Happiness", icon: Sparkles },
];

function FocusPage() {
  const currentUser = getCurrentUser();
  const [total, setTotal] = useState(45 * 60);
  const [left, setLeft] = useState(45 * 60);
  const [running, setRunning] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [atmosphere, setAtmosphere] = useState("Rainy Cafe");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef = useRef(false);

  const handleFocusFinished = (durationSeconds: number, chosenAtmosphere: string) => {
    if (completedRef.current) return;
    completedRef.current = true;
    setSessionCompleted(true);

    const mins = Math.max(1, Math.round(durationSeconds / 60));
    const questRes = completeActionQuest(
      "focus_session",
      `Completed ${mins}m Focus Session (${chosenAtmosphere})`
    );

    if (questRes.completedCount === 0) {
      applyVerifiedProgress({
        xp: mins * 2 + 20,
        gold: Math.round(mins * 1.2) + 15,
        message: `${mins}m Focus Session Complete!`,
        skipAnalytics: true,
      });
    }

    const token = getAccessToken();
    if (token) {
      fetch(`${BACKEND_BASE}/timer/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          duration_minutes: mins,
          room_preset: chosenAtmosphere,
          client_date: getLocalDateKey(),
        }),
      })
        .then(() => {
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("nsn_analytics_updated"));
          }
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    if (!running) {
      if (timer.current) clearInterval(timer.current);
      return;
    }

    timer.current = setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          setRunning(false);
          handleFocusFinished(total, atmosphere);
          return 0;
        }
        return v - 1;
      });
    }, 1000);

    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [running, total, atmosphere]);

  const toggleRunning = () => {
    playClickSound();
    if (left === 0) return;
    setRunning((r) => !r);
  };

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const pct = total === 0 ? 0 : 1 - left / total;
  const R = 130;
  const C = 2 * Math.PI * R;

  const setMinutes = (min: number) => {
    playClickSound();
    setRunning(false);
    completedRef.current = false;
    setSessionCompleted(false);
    setTotal(min * 60);
    setLeft(min * 60);
  };

  return (
    <div className="relative min-h-screen overflow-hidden select-none">
      <img
        src={focusRoom}
        alt="A dim study room with a desk lamp and rain on the window"
        width={1600}
        height={912}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px]" />

      <div className="relative z-10 flex min-h-screen flex-col items-center px-6 py-6">
        <div className="flex w-full items-center justify-between max-w-4xl">
          <div className="flex items-center gap-2 text-xs text-gold">
            <Sparkles className="size-4" />
            <span>Companion Synergy: {currentUser.petName || "Your Pet"} is resting beside you</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="flex items-center gap-1.5 rounded-md border border-border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
            >
              {soundEnabled ? <Volume2 className="size-3.5 text-gold" /> : <VolumeX className="size-3.5 text-muted-foreground" />}
              <span>{soundEnabled ? "Audio On" : "Muted"}</span>
            </button>

            <Link
              to="/dashboard"
              className="flex items-center gap-2 rounded-md border border-border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground"
            >
              <X className="size-3.5" /> Exit Focus
            </Link>
          </div>
        </div>

        <div className="mt-8 text-center">
          <h1 className="font-display text-4xl text-foreground">Focus Chamber</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Finish a full session to verify your Focus Quest and secure daily streak progress.
          </p>
        </div>

        {sessionCompleted && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-jade/50 bg-jade/15 px-4 py-2 text-xs font-semibold text-jade">
            <CheckCircle2 className="size-4" />
            Session Verified! Rewards &amp; Focus Quest completion recorded.
          </div>
        )}

        <div className="relative mt-10 grid size-[300px] place-items-center">
          {/* SVG ring with pointer-events-none so it NEVER blocks clicks */}
          <svg className="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 300 300">
            <circle cx="150" cy="150" r={R} fill="none" stroke="var(--border)" strokeWidth="4" opacity={0.6} />
            <circle
              cx="150"
              cy="150"
              r={R}
              fill="none"
              stroke="var(--gold)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct)}
              className="transition-[stroke-dashoffset] duration-1000 ease-linear shadow-lg"
            />
          </svg>

          {/* Controls in center with high z-index and pointer-events-auto */}
          <div className="relative z-20 flex flex-col items-center justify-center text-center">
            <div className="font-display text-5xl font-semibold tabular-nums text-foreground tracking-tight">
              {mm}:{ss}
            </div>

            <button
              type="button"
              onClick={toggleRunning}
              className="mt-6 grid size-12 place-items-center rounded-full border border-gold/70 bg-surface/90 text-gold shadow-lg shadow-gold/15 transition-all hover:scale-110 hover:border-gold hover:bg-gold/20 active:scale-95 cursor-pointer"
              aria-label={running ? "Pause" : "Start"}
            >
              {running ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current ml-0.5" />}
            </button>
          </div>
        </div>

        <div className="mt-10 text-center">
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground font-medium">
            Session Length
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            {[15, 25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMinutes(m)}
                className={cn(
                  "rounded-md border px-4 py-2 text-sm font-medium transition-all cursor-pointer",
                  total === m * 60
                    ? "border-gold bg-gold/20 text-gold shadow-sm"
                    : "border-border/70 bg-background/60 text-muted-foreground hover:border-gold/40 hover:text-foreground"
                )}
              >
                {m}m
              </button>
            ))}
            <button
              type="button"
              onClick={() => setMinutes(total / 60)}
              className="grid size-9 place-items-center rounded-md border border-border/70 bg-background/60 text-muted-foreground hover:border-gold/40 hover:text-foreground transition-all cursor-pointer"
              aria-label="Reset timer"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>
        </div>

        <div className="mt-auto grid w-full max-w-2xl grid-cols-1 gap-3 pt-12 sm:grid-cols-3">
          {atmospheres.map((a) => (
            <button
              key={a.name}
              type="button"
              onClick={() => {
                playClickSound();
                setAtmosphere(a.name);
              }}
              className={cn(
                "flex items-center gap-3 rounded-lg border bg-background/70 px-4 py-3 text-left backdrop-blur transition-all cursor-pointer",
                atmosphere === a.name
                  ? "border-gold bg-gold/10 shadow-md ring-1 ring-gold/40"
                  : "border-border/60 hover:border-gold/30 hover:bg-background/80"
              )}
            >
              <a.icon className="size-4 text-gold" strokeWidth={1.75} />
              <div>
                <div className="text-sm font-medium text-foreground">{a.name}</div>
                <div className="text-[11px] text-muted-foreground">{a.detail}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
