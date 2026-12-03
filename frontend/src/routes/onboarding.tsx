import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Sparkles, UserCheck } from "lucide-react";
import { useState } from "react";

import { NsnLogo } from "@/components/nsn/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AVATAR_OPTIONS,
  PET_OPTIONS,
  registerUser,
  getAvatarImage,
  getPetImage,
} from "@/lib/auth-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Create your TaskNest character — TaskNest" },
      {
        name: "description",
        content: "Choose your avatar, pet and theme, then begin your TaskNest journey.",
      },
      { property: "og:title", content: "Create your TaskNest character" },
      {
        property: "og:description",
        content: "Choose your avatar, pet and theme, then begin your TaskNest journey.",
      },
    ],
  }),
  component: Onboarding,
});

const steps = ["Choose Avatar", "Choose Pet", "Choose Theme", "Create Account"];

const themes = [
  { name: "Gothic Noir", desc: "Charcoal, Obsidian & Burnished Gold", color: "from-stone-900 to-amber-950/60" },
  { name: "Moonlit Ivory", desc: "Silver Citadel & Pale Slate", color: "from-slate-900 to-zinc-800" },
  { name: "Ember Ruins", desc: "Volcanic Crimson & Molten Ash", color: "from-stone-950 to-red-950/70" },
  { name: "Arcane Violet", desc: "Midnight Runic Amethyst", color: "from-purple-950/70 to-stone-950" },
];

function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]?.id || "cyber-warrior");
  const [selectedPet, setSelectedPet] = useState(PET_OPTIONS[0]?.id || "dragon");
  const [theme, setTheme] = useState(themes[0]?.name || "Gothic Noir");

  // Registration details
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [petName, setPetName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFinish = async () => {
    if (!username.trim()) {
      setErrorMsg("Please choose a username for your challenger.");
      return;
    }
    if (password.trim().length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);

    const chosenPetObj = PET_OPTIONS.find((p) => p.id === selectedPet) ?? PET_OPTIONS[0];

    try {
      const res = await registerUser({
        username: username.trim(),
        email: email.trim() || `${username.trim().toLowerCase()}@tasknest.app`,
        password: password.trim(),
        avatarId: selectedAvatar,
        petSpecies: selectedPet,
        petName: petName.trim() || (chosenPetObj ? chosenPetObj.name : "Companion"),
        theme,
      });
      if (!res.success) {
        setErrorMsg(res.error || "Could not create account. Please try another username.");
        return;
      }
      navigate({ to: "/dashboard" });
    } catch {
      setErrorMsg("Unable to reach server to create your account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const next = () => {
    if (step === 3) {
      handleFinish();
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar px-5 py-6 md:flex">
        <NsnLogo sub={false} />
        <ol className="mt-10 space-y-5">
          {steps.map((label, i) => (
            <li key={label} className="flex items-center gap-3 text-sm">
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full border text-[11px] transition-colors",
                  i < step && "border-gold bg-gold text-primary-foreground font-semibold",
                  i === step && "border-gold text-gold font-semibold",
                  i > step && "border-border text-muted-foreground"
                )}
              >
                {i < step ? <Check className="size-3" /> : i + 1}
              </span>
              <span className={i === step ? "text-foreground font-medium" : "text-muted-foreground"}>
                {label}
              </span>
            </li>
          ))}
        </ol>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col px-6 py-8 sm:px-10">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-2xl text-foreground">{steps[step]}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {step === 0 && "Pick a character portrait that represents you in the Realm."}
              {step === 1 && "Choose your loyal beast companion who will grow alongside you."}
              {step === 2 && "Set the atmospheric tone of your domain."}
              {step === 3 && "Finalize your hero credentials to enter the Order."}
            </p>
          </div>
          <span className="text-sm font-medium text-gold/80">{step + 1}/4</span>
        </div>

        <div className="mt-8 flex-1">
          {/* STEP 1: CHOOSE AVATAR */}
          {step === 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {AVATAR_OPTIONS.map((av) => {
                const isSelected = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setSelectedAvatar(av.id)}
                    className={cn(
                      "panel group relative overflow-hidden p-3 text-center transition-all cursor-pointer",
                      isSelected
                        ? "border-gold shadow-lg shadow-gold/10 ring-1 ring-gold"
                        : "hover:border-gold/50"
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-surface-2">
                      <img
                        src={av.src}
                        alt={av.name}
                        className={cn(
                          "size-full object-cover transition-transform duration-300 group-hover:scale-105",
                          isSelected && "scale-105"
                        )}
                      />
                      {isSelected && (
                        <div className="absolute right-2 top-2 rounded-full bg-gold p-1 text-primary-foreground shadow">
                          <Check className="size-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="mt-2.5 text-xs font-medium text-foreground">{av.name}</div>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 2: CHOOSE PET */}
          {step === 1 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {PET_OPTIONS.map((pt) => {
                const isSelected = selectedPet === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedPet(pt.id)}
                    className={cn(
                      "panel group relative overflow-hidden p-3 text-center transition-all cursor-pointer",
                      isSelected
                        ? "border-gold shadow-lg shadow-gold/10 ring-1 ring-gold"
                        : "hover:border-gold/50"
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-[#0a0b0e] p-2 flex items-center justify-center border border-border/40">
                      <img
                        src={pt.src}
                        alt={pt.name}
                        className={cn(
                          "size-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-md",
                          isSelected && "scale-105"
                        )}
                      />
                      {isSelected && (
                        <div className="absolute right-2 top-2 rounded-full bg-gold p-1 text-primary-foreground shadow">
                          <Check className="size-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="mt-2.5 text-xs font-medium text-foreground">{pt.name}</div>
                    <div className="text-[10px] text-muted-foreground">{pt.species}</div>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 3: CHOOSE THEME */}
          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {themes.map((t) => {
                const isSelected = theme === t.name;
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => setTheme(t.name)}
                    className={cn(
                      "panel p-5 text-left transition-all cursor-pointer",
                      isSelected ? "border-gold ring-1 ring-gold" : "hover:border-gold/40"
                    )}
                  >
                    <div
                      className={cn(
                        "h-20 rounded-md border border-border/50 bg-gradient-to-br shadow-inner",
                        t.color
                      )}
                    />
                    <div className="mt-3.5 flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{t.name}</span>
                      {isSelected && <Check className="size-4 text-gold" />}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{t.desc}</p>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 4: FINAL REGISTRATION */}
          {step === 3 && (
            <div className="grid gap-6 lg:grid-cols-[1fr_360px] max-w-4xl">
              <div className="panel p-6">
                <h2 className="font-display text-xl text-foreground">Create Your Account</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your credentials will be registered in the TaskNest database.
                </p>

                {errorMsg && (
                  <div className="mt-4 rounded-md border border-ember/50 bg-ember/10 p-3 text-xs text-ember">
                    {errorMsg}
                  </div>
                )}

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Hero Username
                    </label>
                    <Input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Choose a unique username"
                      className="mt-1.5 bg-surface"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 bg-surface"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Password
                    </label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="mt-1.5 bg-surface"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Companion Pet Name (Optional)
                    </label>
                    <Input
                      value={petName}
                      onChange={(e) => setPetName(e.target.value)}
                      placeholder="e.g. Ignis or Ember"
                      className="mt-1.5 bg-surface"
                    />
                  </div>
                </div>
              </div>

              {/* Character Summary Preview Card */}
              <div className="panel flex flex-col items-center p-6 text-center">
                <div className="flex items-center gap-4">
                  <div className="size-20 overflow-hidden rounded-xl border border-gold/60 bg-surface shadow-md">
                    <img
                      src={getAvatarImage(selectedAvatar)}
                      alt="Avatar Preview"
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="size-20 overflow-hidden rounded-xl border border-gold/60 bg-surface p-1.5 shadow-md">
                    <img
                      src={getPetImage(selectedPet)}
                      alt="Pet Preview"
                      className="size-full object-contain"
                    />
                  </div>
                </div>

                <div className="mt-4 font-display text-lg text-foreground">
                  {username || "Challenger"}
                </div>
                <div className="text-xs text-gold">Level 1 · Novice Vanguard</div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  Pet:{" "}
                  <span className="text-foreground">
                    {petName || PET_OPTIONS.find((p) => p.id === selectedPet)?.name}
                  </span>
                </div>

                <div className="mt-6 w-full rounded-lg border border-border/60 bg-surface/50 p-3 text-left text-xs text-muted-foreground">
                  <div className="flex justify-between py-1">
                    <span>Avatar:</span>
                    <span className="text-foreground">
                      {AVATAR_OPTIONS.find((a) => a.id === selectedAvatar)?.name}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Species:</span>
                    <span className="text-foreground capitalize">{selectedPet}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Theme:</span>
                    <span className="text-foreground">{theme}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-[11px] text-jade">
                  <Sparkles className="size-3.5" /> Ready to conquer today's quest
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex justify-end gap-3 border-t border-border/40 pt-4">
          {step > 0 && (
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setStep(step - 1)}
              className="border-border text-foreground hover:bg-surface"
            >
              Back
            </Button>
          )}
          <Button
            onClick={next}
            disabled={isSubmitting}
            className="bg-gold px-8 text-primary-foreground font-medium hover:bg-gold-soft transition-all shadow-md flex items-center gap-2"
          >
            {isSubmitting ? (
              "Forging Character..."
            ) : step === 3 ? (
              <>
                <UserCheck className="size-4" /> Enter the Realm
              </>
            ) : (
              "Next"
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
