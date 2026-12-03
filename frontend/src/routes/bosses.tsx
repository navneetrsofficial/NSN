import { createFileRoute, Link } from "@tanstack/react-router";
import { Gem, Swords, Zap, MessageSquareWarning, RotateCcw, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";

import bossHydra from "@/assets/boss-hydra.jpg";
import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Button } from "@/components/ui/button";
import { boss } from "@/lib/nsn-data";
import {
  applyVerifiedProgress,
  completeActionQuest,
  getBossState,
  resetBossBattle,
  saveBossState,
  type BossState,
} from "@/lib/quest-store";
import { playBossHitSound } from "@/lib/rewards";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bosses")({
  head: () => ({
    meta: [
      { title: "Boss Battles — TaskNest" },
      {
        name: "description",
        content:
          "Fight world bosses with finished tasks. Every completed quest deals damage and earns rare rewards.",
      },
      { property: "og:title", content: "Boss Battles — TaskNest" },
      { property: "og:description", content: "Attack the world boss with your tasks." },
    ],
  }),
  component: BossPage,
});

const BOSS_DISTRACTION_QUOTES = [
  "“Bro, just one 15-second reel won't hurt... look, a golden retriever trying lemon!”",
  "“You’ve worked hard for 3 minutes! Time for an hour-long documentary on how pencils are made!”",
  "“Wait! Check WhatsApp! Someone might have reacted with a thumb emoji in the 67-person group!”",
  "“Just open YouTube for background music... oh look, 4K restoration of ancient Roman cooking!”",
  "“You can always start fresh on Monday at exactly 9:00 AM instead!”",
];

function BossPage() {
  const [bossState, setBossState] = useState<BossState>({
    hp: boss.hp,
    maxHp: boss.maxHp,
    strikes: 1,
    defeated: false,
  });
  const [currentQuote, setCurrentQuote] = useState(BOSS_DISTRACTION_QUOTES[0]);
  const [isShaking, setIsShaking] = useState(false);
  const [noStrikeWarning, setNoStrikeWarning] = useState(false);
  const [floatingDamage, setFloatingDamage] = useState<{ id: number; text: string }[]>([]);

  useEffect(() => {
    setBossState(getBossState());
    const sync = () => setBossState(getBossState());
    window.addEventListener("nsn_boss_updated", sync);
    return () => window.removeEventListener("nsn_boss_updated", sync);
  }, []);

  const pct = Math.round((bossState.hp / bossState.maxHp) * 100);

  const handleAttack = () => {
    if (bossState.hp <= 0 || bossState.defeated) return;

    if (bossState.strikes <= 0) {
      setNoStrikeWarning(true);
      setTimeout(() => setNoStrikeWarning(false), 3500);
      return;
    }

    setNoStrikeWarning(false);
    playBossHitSound();
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 300);

    const dmg = 25;
    const nextHp = Math.max(0, bossState.hp - dmg);
    const nextStrikes = bossState.strikes - 1;
    const isNowDefeated = nextHp === 0;

    const updatedBoss: BossState = {
      ...bossState,
      hp: nextHp,
      strikes: nextStrikes,
      defeated: isNowDefeated,
    };
    saveBossState(updatedBoss);
    setBossState(updatedBoss);

    const randomQuote =
      BOSS_DISTRACTION_QUOTES[Math.floor(Math.random() * BOSS_DISTRACTION_QUOTES.length)];
    setCurrentQuote(randomQuote);

    const dmgId = Date.now();
    setFloatingDamage((prev) => [...prev, { id: dmgId, text: `-${dmg} HP` }]);
    setTimeout(() => {
      setFloatingDamage((prev) => prev.filter((d) => d.id !== dmgId));
    }, 1200);

    if (isNowDefeated) {
      applyVerifiedProgress({
        xp: 900,
        gold: 300,
        gems: 15,
        message: "HYDRA VANQUISHED! Realm Cleansed of Procrastination!",
      });
      completeActionQuest("boss_defeat", "Vanquished Procrastination Hydra in Boss Battles");
    }
  };

  const handleSummonNew = () => {
    const fresh = resetBossBattle();
    setBossState(fresh);
  };

  return (
    <AppShell>
      <PageHeader
        title="Boss Battles"
        subtitle="Verified quests charge Vanguard Strikes. Strike down procrastination together."
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        {/* Main Boss Display Panel */}
        <div className={cn("panel overflow-hidden transition-transform", isShaking && "animate-shake")}>
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/90">
            <img
              src={bossHydra}
              alt="A many-headed crimson hydra rising from volcanic ruins"
              loading="eager"
              className="size-full object-cover object-center transition-transform duration-500 hover:scale-102"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-black/30" />

            {floatingDamage.map((d) => (
              <div
                key={d.id}
                className="pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 font-display text-4xl font-extrabold text-ember drop-shadow-[0_4px_12px_rgba(255,0,0,0.8)] animate-bounce"
              >
                {d.text}
              </div>
            ))}

            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="rounded-full bg-ember/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ember border border-ember/40">
                  Active World Boss
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl drop-shadow">
                  {boss.name}
                </h2>
                <div className="text-xs text-muted-foreground">{boss.phase}</div>
              </div>

              {bossState.hp <= 0 && (
                <span className="rounded-md border border-jade bg-jade/20 px-3 py-1 text-sm font-bold text-jade">
                  DEFEATED
                </span>
              )}
            </div>
          </div>

          <div className="p-5">
            <div className="flex justify-between text-xs font-medium text-muted-foreground">
              <span>
                {bossState.hp} / {bossState.maxHp} HP
              </span>
              <span className={cn(bossState.hp <= 100 ? "text-ember font-bold" : "text-foreground")}>
                {pct}% Remaining
              </span>
            </div>

            <div className="mt-2 h-3.5 overflow-hidden rounded-full bg-secondary border border-border/50">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  pct > 50 ? "bg-ember" : pct > 20 ? "bg-amber-500" : "bg-red-600 animate-pulse"
                )}
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="mt-5 rounded-lg border border-ember/30 bg-ember/10 p-3.5 text-xs text-foreground">
              <div className="flex items-center gap-2 font-semibold text-ember uppercase tracking-wider text-[10px]">
                <MessageSquareWarning className="size-3.5" /> Hydra Distraction Whisper
              </div>
              <p className="mt-1.5 italic text-muted-foreground leading-relaxed">
                {currentQuote}
              </p>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Vanguard Damage
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-4">
                {boss.damage.map((d) => (
                  <div
                    key={d.name}
                    className="rounded-lg border border-border/60 bg-surface-2/50 p-3 text-center"
                  >
                    <div className="text-xs font-medium text-foreground">{d.name}</div>
                    <div className="mt-0.5 text-[11px] font-semibold text-ember">-{d.amount} HP</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Action Column */}
        <div className="space-y-5">
          <div className="panel p-5">
            <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Victory Spoils
            </h2>
            <p className="mt-2 flex items-center gap-2 font-display text-lg text-gold font-semibold">
              <Gem className="size-5 text-gold" /> {boss.reward}
            </p>
          </div>

          <div className="panel p-5">
            <h2 className="flex items-center gap-2 font-display text-base text-foreground">
              <Zap className="size-4 text-ember" /> Boss Ability
            </h2>
            <div className="mt-2 font-semibold text-sm text-foreground">{boss.ability}</div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {boss.abilityDesc}
            </p>
            <div className="mt-3 rounded border border-border/50 bg-surface-2/40 p-2 text-[11px] text-muted-foreground">
              Triggers automatic 30-minute doomscrolling reel recommendations right as you sit down to focus.
            </div>
          </div>

          <div className="panel p-4 flex items-center justify-between border-gold/30">
            <span className="text-xs text-muted-foreground">Vanguard Strikes Ready</span>
            <span className="font-display text-lg font-bold text-gold">
              {bossState.strikes} ⚡
            </span>
          </div>

          {noStrikeWarning && (
            <div className="rounded-lg border border-ember/50 bg-ember/10 p-3 text-xs text-ember flex items-start gap-2">
              <ShieldAlert className="size-4 shrink-0 mt-0.5" />
              <div>
                No Boss Strikes left!{" "}
                <Link to="/tasks" className="underline font-semibold">
                  Verify a quest
                </Link>{" "}
                or finish a{" "}
                <Link to="/focus" className="underline font-semibold">
                  Focus Session
                </Link>{" "}
                to earn +2 Strikes.
              </div>
            </div>
          )}

          {bossState.hp > 0 ? (
            <Button
              onClick={handleAttack}
              className="w-full bg-ember py-6 text-base font-semibold text-foreground hover:bg-ember/85 shadow-lg shadow-ember/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Swords className="size-5" />
              Strike Hydra (-25 HP · 1 ⚡)
            </Button>
          ) : (
            <Button
              onClick={handleSummonNew}
              variant="outline"
              className="w-full py-6 text-sm font-semibold border-gold/50 text-gold hover:bg-gold/10 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="size-4" />
              Hydra Vanquished! Summon Next Boss
            </Button>
          )}

          <p className="text-center text-[11px] text-muted-foreground">
            Every verified quest grants +2 Strikes and deals -25 passive damage to the Hydra.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
