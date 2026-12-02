import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  PawPrint,
  Play,
  ShieldCheck,
  Sparkles,
  Swords,
  Timer,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_USER, getCurrentUser, type AuthUser } from "@/lib/auth-store";
import type { Task } from "@/lib/nsn-data";
import {
  MIN_ACTIVE_SECONDS,
  MIN_PROOF_LENGTH,
  getQuestSecondsRemaining,
  getStreakStatus,
  startPersonalQuest,
  verifyAndCompletePersonalQuest,
} from "@/lib/quest-store";
import { playAudioEffect } from "@/lib/rewards";
import { cn } from "@/lib/utils";

const priorityTone: Record<Task["priority"], string> = {
  high: "border-ember/50 text-ember",
  medium: "border-gold/50 text-gold",
  low: "border-border text-muted-foreground",
};

export function StreakCountdownCard({ className }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<AuthUser>(DEFAULT_USER);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());
    setUser(getCurrentUser());
    const syncUser = () => setUser(getCurrentUser());
    window.addEventListener("nsn_user_updated", syncUser);
    // Keep streak status synced cleanly across midnight (23:59) rollover without displaying a clock
    const id = setInterval(() => {
      setNow(new Date());
      setUser(getCurrentUser());
    }, 15000);
    return () => {
      window.removeEventListener("nsn_user_updated", syncUser);
      clearInterval(id);
    };
  }, []);

  const status = mounted && now
    ? getStreakStatus(user, now)
    : {
        streak: 0,
        longestStreak: 0,
        lastStreakDate: null,
        securedToday: false,
        secondsLeft: 0,
        countdownText: "--:--:--",
      };

  return (
    <div
      className={cn(
        "panel flex flex-col justify-between p-4 transition-colors",
        status.securedToday ? "border-jade/40 bg-jade/5" : "",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Streak</span>
        <Flame
          className={cn("size-4", status.securedToday ? "text-jade" : "text-gold")}
          strokeWidth={1.75}
        />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-2xl text-foreground">
          {status.streak} {status.streak === 1 ? "day" : "days"}
        </span>
        <span className="text-[11px] text-muted-foreground">Best: {status.longestStreak}d</span>
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        {status.securedToday ? (
          <>
            <Lock className="size-3 shrink-0 text-jade" />
            <span className="text-jade">Today&apos;s streak secured</span>
          </>
        ) : (
          <span>Complete 1 verified quest today</span>
        )}
      </div>
    </div>
  );
}

export function VerifiedQuestList({
  quests,
  compact = false,
}: {
  quests: Task[];
  compact?: boolean;
}) {
  const [nowMs, setNowMs] = useState<number>(0);
  const [verifyingQuest, setVerifyingQuest] = useState<Task | null>(null);
  const [proofText, setProofText] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);

  const hasActiveProofQuest = quests.some(
    (q) => !q.done && (q.verificationMode ?? "proof_work") === "proof_work" && Boolean(q.startedAt)
  );

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  useEffect(() => {
    if (!hasActiveProofQuest) return;
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [hasActiveProofQuest]);

  const handleStartQuest = (quest: Task) => {
    playAudioEffect("click");
    const res = startPersonalQuest(quest.id);
    if (!res.ok && res.error) {
      setInlineNotice(res.error);
      setTimeout(() => setInlineNotice(null), 3500);
    } else {
      setNowMs(Date.now());
    }
  };

  const openVerifyModal = (quest: Task) => {
    playAudioEffect("click");
    setVerifyError(null);
    setProofText("");
    setVerifyingQuest(quest);
  };

  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingQuest) return;
    const res = verifyAndCompletePersonalQuest(verifyingQuest.id, proofText);
    if (!res.ok) {
      setVerifyError(res.error || "Verification failed.");
      return;
    }
    setVerifyingQuest(null);
    setProofText("");
    setVerifyError(null);
  };

  if (quests.length === 0) {
    return (
      <div className="panel p-8 text-center text-sm text-muted-foreground">
        No quests in this category. Add a new quest above or complete an in-app challenge!
      </div>
    );
  }

  return (
    <>
      {inlineNotice && (
        <div className="mb-3 rounded-lg border border-gold/40 bg-gold/10 px-3.5 py-2 text-xs text-gold">
          {inlineNotice}
        </div>
      )}

      <ul className="space-y-2.5">
        {quests.map((task) => {
          const mode = task.verificationMode ?? "proof_work";
          const isLockedDone = Boolean(task.done || task.rewardClaimed);
          const secondsLeft =
            mode === "proof_work" && task.startedAt && nowMs > 0
              ? getQuestSecondsRemaining(task, nowMs)
              : MIN_ACTIVE_SECONDS;
          const isStarted = mode === "proof_work" && Boolean(task.startedAt) && !isLockedDone;
          const canVerify = isStarted && secondsLeft === 0;

          return (
            <li
              key={task.id}
              className={cn(
                "panel flex flex-wrap items-center justify-between gap-3 p-4 transition-all",
                isLockedDone
                  ? "border-jade/30 bg-surface/50 opacity-85"
                  : "border-border bg-surface-2/35 hover:border-gold/40"
              )}
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border",
                    isLockedDone
                      ? "border-jade/50 bg-jade/15 text-jade"
                      : isStarted
                      ? "border-gold/50 bg-gold/15 text-gold animate-pulse"
                      : "border-border bg-surface-2 text-muted-foreground"
                  )}
                >
                  {isLockedDone ? (
                    <CheckCircle2 className="size-4" />
                  ) : mode === "focus_session" ? (
                    <Timer className="size-4 text-gold" />
                  ) : mode === "boss_defeat" ? (
                    <Swords className="size-4 text-ember" />
                  ) : mode === "pet_care" ? (
                    <PawPrint className="size-4 text-gold" />
                  ) : mode === "first_quest" ? (
                    <Sparkles className="size-4 text-gold" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "text-sm font-medium",
                        isLockedDone ? "text-muted-foreground line-through" : "text-foreground"
                      )}
                    >
                      {task.title}
                    </span>
                    {!compact && (
                      <Badge variant="outline" className="text-[10px]">
                        {task.tag}
                      </Badge>
                    )}
                    {!compact && (
                      <Badge
                        variant="outline"
                        className={cn(priorityTone[task.priority], "capitalize text-[10px]")}
                      >
                        {task.priority}
                      </Badge>
                    )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="font-semibold text-gold">+{task.xp} XP</span>
                    <span>·</span>
                    <span className="font-semibold text-amber-400">+{task.gold} Gold</span>
                    <span>·</span>
                    <span>Due {task.due}</span>
                    {isLockedDone && task.proofText && (
                      <>
                        <span>·</span>
                        <span className="truncate text-jade/90 max-w-[260px]" title={task.proofText}>
                          Proof: {task.proofText}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Action Area — Strictly prevents fake clicking */}
              <div className="flex shrink-0 items-center gap-2">
                {isLockedDone ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-jade/40 bg-jade/10 px-2.5 py-1 text-[11px] font-semibold text-jade">
                    <Lock className="size-3" /> Verified & Claimed
                  </span>
                ) : mode === "focus_session" ? (
                  <Link to="/focus">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gold/50 text-gold hover:bg-gold/10 cursor-pointer text-xs"
                    >
                      Do Focus Session <ArrowRight className="size-3.5 ml-1" />
                    </Button>
                  </Link>
                ) : mode === "boss_defeat" ? (
                  <Link to="/bosses">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-ember/50 text-ember hover:bg-ember/10 cursor-pointer text-xs"
                    >
                      Battle Hydra <ArrowRight className="size-3.5 ml-1" />
                    </Button>
                  </Link>
                ) : mode === "pet_care" ? (
                  <Link to="/pet">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gold/50 text-gold hover:bg-gold/10 cursor-pointer text-xs"
                    >
                      Care in Sanctuary <ArrowRight className="size-3.5 ml-1" />
                    </Button>
                  </Link>
                ) : mode === "first_quest" ? (
                  <span className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-[11px] text-muted-foreground">
                    Auto-verifies on 1st quest
                  </span>
                ) : !isStarted ? (
                  <Button
                    size="sm"
                    onClick={() => handleStartQuest(task)}
                    className="bg-gold/15 border border-gold/50 text-gold hover:bg-gold hover:text-primary-foreground cursor-pointer text-xs"
                  >
                    <Play className="size-3 mr-1" /> Start Quest
                  </Button>
                ) : !canVerify ? (
                  <Button
                    size="sm"
                    disabled
                    variant="outline"
                    className="border-gold/40 text-gold/80 text-xs tabular-nums"
                  >
                    <Clock className="size-3 mr-1.5 animate-spin" />
                    Working… {secondsLeft}s
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => openVerifyModal(task)}
                    className="bg-jade text-primary-foreground hover:bg-jade/85 cursor-pointer text-xs font-semibold shadow-sm"
                  >
                    <ShieldCheck className="size-3.5 mr-1" /> Verify & Complete
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Completion Proof Modal */}
      <Dialog open={Boolean(verifyingQuest)} onOpenChange={(o) => !o && setVerifyingQuest(null)}>
        <DialogContent className="max-w-md border-border bg-surface text-foreground shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-display">
              <ShieldCheck className="size-5 text-jade" /> Verify Completed Quest
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Enter proof or a brief summary of what you actually completed for{" "}
              <strong className="text-foreground">{verifyingQuest?.title}</strong>. Once verified, rewards are
              granted once and locked.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitVerification} className="space-y-4 pt-2">
            {verifyError && (
              <div className="rounded-md border border-ember/50 bg-ember/10 p-2.5 text-xs text-ember">
                {verifyError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="quest-proof" className="text-xs font-medium text-foreground">
                Proof of Completion <span className="text-gold">*</span>
              </label>
              <Textarea
                id="quest-proof"
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder="e.g. Completed DBMS normalization notes (unit 3) and solved 4 ER diagram exercises."
                rows={3}
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
                autoFocus
              />
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Minimum {MIN_PROOF_LENGTH} characters required</span>
                <span className={proofText.trim().length >= MIN_PROOF_LENGTH ? "text-jade" : ""}>
                  {proofText.trim().length}/{MIN_PROOF_LENGTH}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-border/70 bg-surface-2/60 p-3 text-xs text-muted-foreground">
              Reward on verification:{" "}
              <strong className="text-gold">+{verifyingQuest?.xp} XP</strong> ·{" "}
              <strong className="text-amber-400">+{verifyingQuest?.gold} Gold</strong> ·{" "}
              <strong className="text-ember">+2 Boss Strikes</strong>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVerifyingQuest(null)}
                className="border-border hover:bg-secondary cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-jade text-primary-foreground hover:bg-jade/90 cursor-pointer font-semibold"
              >
                <CheckCircle2 className="size-4 mr-1" /> Submit Proof & Claim
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
