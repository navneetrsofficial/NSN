import { createFileRoute } from "@tanstack/react-router";
import { Heart, Skull, Utensils, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, Meter, PageHeader } from "@/components/nsn/AppShell";
import { Button } from "@/components/ui/button";
import { getCurrentUser, getPetImage, saveCurrentUser, type AuthUser } from "@/lib/auth-store";
import { evolutionPath, pet as defaultPet, petMemorial } from "@/lib/nsn-data";
import { completeActionQuest } from "@/lib/quest-store";
import { triggerReward } from "@/lib/rewards";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pet")({
  head: () => ({
    meta: [
      { title: "My Pet Sanctuary — TaskNest" },
      {
        name: "description",
        content:
          "Feed, pet and evolve your companion. Health, happiness and hunger change with your habits.",
      },
      { property: "og:title", content: "My Pet Sanctuary — TaskNest" },
      { property: "og:description", content: "Your companion, your motivation." },
    ],
  }),
  component: PetPage,
});

type HeartSpark = { id: number; x: number; y: number; dx: number };

function PetPage() {
  const [currentUser, setCurrentUser] = useState<AuthUser>(getCurrentUser());
  const [happiness, setHappiness] = useState(defaultPet.happiness);
  const [hunger, setHunger] = useState(defaultPet.hunger);
  const [health, setHealth] = useState(defaultPet.health);
  const [sparks, setSparks] = useState<HeartSpark[]>([]);
  const [feedError, setFeedError] = useState<string | null>(null);

  useEffect(() => {
    const handleUpdate = () => setCurrentUser(getCurrentUser());
    window.addEventListener("nsn_user_updated", handleUpdate);
    return () => window.removeEventListener("nsn_user_updated", handleUpdate);
  }, []);

  const petIt = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setSparks((s) => [
      ...s,
      {
        id,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        dx: Math.round((Math.random() - 0.5) * 80),
      },
    ]);
    setHappiness((h) => Math.min(100, h + 3));
    setTimeout(() => setSparks((s) => s.filter((k) => k.id !== id)), 1100);
  };

  const handleFeed = () => {
    if (currentUser.gold < 25) {
      setFeedError("You need at least 25 Gold to purchase a feast for your companion!");
      setTimeout(() => setFeedError(null), 4000);
      return;
    }
    setFeedError(null);
    const updatedUser: AuthUser = {
      ...currentUser,
      gold: currentUser.gold - 25,
      xp: currentUser.xp + 10,
    };
    saveCurrentUser(updatedUser);
    setHunger((h) => Math.max(0, h - 20));
    setHappiness((h) => Math.min(100, h + 8));
    setHealth((hl) => Math.min(100, hl + 5));
    triggerReward(10, -25, `Fed ${currentUser.petName || defaultPet.name}! (+8 Happiness, -20 Hunger)`);
    completeActionQuest("pet_care", `Fed ${currentUser.petName || "Companion"} in Sanctuary`);
  };

  const petImg = getPetImage(currentUser.petSpecies);

  return (
    <AppShell>
      <PageHeader title="My Pet Sanctuary" subtitle="Your companion, your motivation." />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="panel relative overflow-hidden p-6 flex flex-col items-center">
          <button
            onClick={petIt}
            className="group relative mx-auto block w-full max-w-sm cursor-pointer p-4 select-none"
            aria-label="Pet your companion"
          >
            <div className="relative mx-auto size-64 overflow-hidden rounded-2xl bg-surface-2/40 p-4 border border-gold/30 shadow-inner flex items-center justify-center">
              <img
                src={petImg}
                alt={currentUser.petName || defaultPet.name}
                loading="lazy"
                className="size-full object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            {sparks.map((s) => (
              <Heart
                key={s.id}
                className="heart-pop pointer-events-none absolute size-6 fill-ember text-ember shadow-md"
                style={{ left: s.x, top: s.y, ["--dx" as string]: `${s.dx}px` }}
              />
            ))}
          </button>
          <p className="mt-3 text-center text-xs text-muted-foreground flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-gold" />
            Click your pet to show affection (+3 Happiness)
          </p>

          <div className="mt-8 w-full border-t border-border/40 pt-6">
            <h2 className="font-display text-base text-foreground">Evolution Milestone Path</h2>
            <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-7">
              {evolutionPath.map((stage, i) => (
                <div
                  key={stage.stage}
                  className={cn(
                    "rounded-lg border p-3 text-center transition-all",
                    i === 0
                      ? "border-gold bg-gold/15 text-gold shadow-sm font-semibold"
                      : "border-border/60 bg-surface-2/40 text-muted-foreground"
                  )}
                >
                  <div className="text-[11px] font-medium">{stage.stage}</div>
                  <div className="mt-0.5 text-[10px] opacity-80">{stage.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="panel p-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-lg text-foreground capitalize">
                  {currentUser.petName || defaultPet.name}
                </h2>
                <div className="text-xs text-muted-foreground capitalize">
                  {currentUser.petSpecies} · Lv. {defaultPet.level}
                </div>
              </div>
              <span className="rounded-md border border-gold/40 bg-gold/10 px-2 py-0.5 text-xs font-semibold text-gold">
                Lv. {defaultPet.level}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <Meter label="Health" value={health} tone="jade" />
              <Meter label="Happiness" value={happiness} tone="gold" />
              <Meter label="Hunger" value={hunger} tone="ember" />
            </div>

            {feedError && (
              <div className="mt-3 rounded-md border border-ember/50 bg-ember/10 p-2.5 text-xs text-ember">
                {feedError}
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                onClick={petIt}
                className="border-gold/40 text-foreground hover:bg-gold/10 hover:text-gold cursor-pointer"
              >
                <Heart className="size-4 text-ember mr-1.5" /> Pet Companion
              </Button>
              <Button
                onClick={handleFeed}
                className="bg-gold text-primary-foreground hover:bg-gold-soft font-medium shadow cursor-pointer"
              >
                <Utensils className="size-4 mr-1.5" /> Feed Feast
              </Button>
            </div>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              Feeding costs 25 Gold (Balance: {currentUser.gold} Gold)
            </p>
          </div>

          <div className="panel p-5">
            <h2 className="font-display text-base text-foreground">Care Rules & Vitals</h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-gold" />
                <span>3 days unfed — health starts to drop.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-ember" />
                <span>5 days unfed — pet enters the memorial.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-jade" />
                <span>Completed quests grant Pet XP and loyalty.</span>
              </li>
            </ul>
          </div>

          <div className="panel p-5">
            <h2 className="flex items-center gap-2 font-display text-base text-foreground">
              <Skull className="size-4 text-muted-foreground" /> Memorial Chamber
            </h2>
            <div className="mt-3 rounded-lg border border-border/60 bg-surface-2/40 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">
                  {petMemorial[0]?.name} · {petMemorial[0]?.species}
                </span>
                <span className="text-xs text-muted-foreground">{petMemorial[0]?.lived}</span>
              </div>
              <div className="mt-1 text-[11px] text-ember">{petMemorial[0]?.cause}</div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
