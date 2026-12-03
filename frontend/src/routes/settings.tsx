import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Check,
  Coins,
  LogOut,
  Moon,
  Palette,
  PawPrint,
  Save,
  Shield,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  AVATAR_OPTIONS,
  DEFAULT_USER,
  PET_OPTIONS,
  getCurrentUser,
  getAvatarImage,
  getPetImage,
  removeAccessToken,
  saveCurrentUser,
  updateProfileOnBackend,
  type AuthUser,
} from "@/lib/auth-store";
import { awardRewards, isSoundEnabled, playAudioEffect, setSoundEnabled } from "@/lib/rewards";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — TaskNest" },
      {
        name: "description",
        content: "Customize your avatar, companion pet, audio preferences, theme, and account settings.",
      },
      { property: "og:title", content: "Settings — TaskNest" },
      { property: "og:description", content: "Preferences and customizations." },
    ],
  }),
  component: SettingsPage,
});

const THEMES = [
  { id: "gothic-noir", name: "Gothic Noir", desc: "Obsidian deep tones with warm gold radiance", color: "from-gold/20 to-black" },
  { id: "cyber-neon", name: "Cyber Neon", desc: "Cyan conduits with vibrant neon accents", color: "from-cyan-500/20 to-black" },
  { id: "crimson-ember", name: "Crimson Ember", desc: "Volcanic ash with molten ember highlights", color: "from-ember/20 to-black" },
  { id: "arcane-violet", name: "Arcane Violet", desc: "Mystic starlight with royal purple aura", color: "from-violet-arcane/20 to-black" },
];

function SettingsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser>(DEFAULT_USER);
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_USER.avatarId);
  const [selectedPet, setSelectedPet] = useState(DEFAULT_USER.petSpecies);
  const [petName, setPetName] = useState(DEFAULT_USER.petName);
  const [selectedTheme, setSelectedTheme] = useState(DEFAULT_USER.theme);
  const [soundOn, setSoundOn] = useState(true);
  const [email, setEmail] = useState("");
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const sync = () => {
      const current = getCurrentUser();
      setUser(current);
      setSelectedAvatar(current.avatarId);
      setSelectedPet(current.petSpecies);
      setPetName(current.petName || "Companion");
      setSelectedTheme(current.theme || "Gothic Noir");
      setEmail(current.email || "");
    };
    sync();
    setSoundOn(isSoundEnabled());
    window.addEventListener("nsn_user_updated", sync);
    return () => window.removeEventListener("nsn_user_updated", sync);
  }, []);

  const handleToggleSound = (checked: boolean) => {
    setSoundOn(checked);
    setSoundEnabled(checked);
    if (checked) {
      playAudioEffect("chime");
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: AuthUser = {
      ...user,
      avatarId: selectedAvatar,
      petSpecies: selectedPet,
      petName: petName.trim() || user.petName,
      theme: selectedTheme,
      email: email.trim(),
    };

    saveCurrentUser(updatedUser);
    setSoundEnabled(soundOn);
    updateProfileOnBackend({
      avatar_preset: selectedAvatar,
      pet_species: selectedPet,
      pet_name: petName.trim() || user.petName,
      theme_preference: selectedTheme,
      email: email.trim(),
      sound_enabled: soundOn,
    });

    playAudioEffect("chime");
    awardRewards({
      xp: 25,
      gold: 15,
      message: "Customizations Applied!",
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleLogout = () => {
    playAudioEffect("click");
    removeAccessToken();
    navigate({ to: "/" });
  };

  const currentAvatarSrc = getAvatarImage(selectedAvatar);
  const currentPetSrc = getPetImage(selectedPet);

  return (
    <AppShell>
      <PageHeader
        title="Settings & Customization"
        subtitle="Manage your adventurer portrait, combat companion, audio preferences, and security."
        action={
          <div className="flex items-center gap-2">
            {savedSuccess && (
              <span className="flex items-center gap-1 text-xs font-semibold text-jade animate-in fade-in">
                <Check className="size-4" /> Preferences Saved!
              </span>
            )}
            <Button
              onClick={handleSaveSettings}
              className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer font-medium text-xs shadow-md"
            >
              <Save className="size-3.5 mr-1.5" /> Save Changes
            </Button>
          </div>
        }
      />

      <div className="space-y-7">
        {/* Section 1: Character Avatar Customization */}
        <div className="panel p-6">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <User className="size-4 text-gold" /> Character Avatar
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Choose the visual identity displayed on your profile, leaderboard, and projects.
              </p>
            </div>
            <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-gold/50 bg-surface-2 p-0.5 ring-2 ring-gold/20 shadow-sm">
              <img src={currentAvatarSrc} alt="Selected Avatar" className="size-full object-cover" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {AVATAR_OPTIONS.map((av) => {
              const active = selectedAvatar === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => {
                    setSelectedAvatar(av.id);
                    playAudioEffect("click");
                  }}
                  className={`group relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all cursor-pointer ${
                    active
                      ? "border-gold bg-gold/10 shadow-lg shadow-gold/10 ring-2 ring-gold/30"
                      : "border-border bg-surface-2/60 hover:border-gold/40 hover:bg-surface-2"
                  }`}
                >
                  <div className="size-16 overflow-hidden rounded-xl border border-border/80 bg-background/50 shadow-sm transition-transform group-hover:scale-105">
                    <img src={av.src} alt={av.name} className="size-full object-cover" />
                  </div>
                  <div className="mt-2.5 text-xs font-semibold text-foreground group-hover:text-gold transition-colors">
                    {av.name}
                  </div>
                  {active && (
                    <span className="absolute top-2 right-2 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-primary-foreground">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Companion & Pet Customization */}
        <div className="panel p-6">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <PawPrint className="size-4 text-gold" /> Companion Ally
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Switch or re-bond with your legendary creature companion.
              </p>
            </div>
            <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-gold/50 bg-surface-2 p-1 ring-2 ring-gold/20 shadow-sm">
              <img src={currentPetSrc} alt="Selected Pet" className="size-full object-contain" />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {PET_OPTIONS.map((pt) => {
              const active = selectedPet === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    setSelectedPet(pt.id);
                    playAudioEffect("click");
                  }}
                  className={`group relative flex flex-col items-center rounded-xl border p-3.5 text-center transition-all cursor-pointer ${
                    active
                      ? "border-gold bg-gold/10 shadow-lg shadow-gold/10 ring-2 ring-gold/30"
                      : "border-border bg-surface-2/60 hover:border-gold/40 hover:bg-surface-2"
                  }`}
                >
                  <div className="size-16 overflow-hidden rounded-xl border border-border/80 bg-background/50 p-1 shadow-sm transition-transform group-hover:scale-105">
                    <img src={pt.src} alt={pt.name} className="size-full object-contain" />
                  </div>
                  <div className="mt-2.5 text-xs font-semibold text-foreground group-hover:text-gold transition-colors">
                    {pt.name}
                  </div>
                  {active && (
                    <span className="absolute top-2 right-2 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-primary-foreground">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 max-w-sm space-y-1.5 pt-2">
            <label htmlFor="pet-name" className="text-xs font-medium text-foreground">
              Companion Nickname
            </label>
            <Input
              id="pet-name"
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              placeholder="e.g. Ignis, Astra, Spark"
              className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
            />
          </div>
        </div>

        {/* Section 3: Audio & Atmosphere Settings */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Sound Preferences */}
          <div className="panel p-6 flex flex-col justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                {soundOn ? <Volume2 className="size-4 text-gold" /> : <VolumeX className="size-4 text-muted-foreground" />}
                Sound & Synthesizer
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Browser Web Audio feedback for quest completions, boss attacks, and level-ups.
              </p>

              <div className="mt-5 flex items-center justify-between rounded-lg border border-border bg-surface-2/60 p-4">
                <div>
                  <div className="text-xs font-semibold text-foreground">Audio Effects</div>
                  <div className="text-[11px] text-muted-foreground">
                    {soundOn ? "Enabled — playing triumph chimes & combat sound" : "Muted — silent mode"}
                  </div>
                </div>
                <Switch
                  checked={soundOn}
                  onCheckedChange={handleToggleSound}
                  className="data-[state=checked]:bg-gold"
                />
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-border/60">
              <Button
                type="button"
                variant="outline"
                onClick={() => playAudioEffect("chime")}
                className="w-full text-xs cursor-pointer border-border hover:border-gold/50"
              >
                <Sparkles className="size-3.5 mr-1.5 text-gold" /> Test Triumph Chime
              </Button>
            </div>
          </div>

          {/* Theme & Aesthetics */}
          <div className="panel p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Palette className="size-4 text-gold" /> Theme Atmosphere
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Tailor the realm color scheme and visual ambiance.
            </p>

            <div className="mt-4 space-y-2">
              {THEMES.map((th) => {
                const active = selectedTheme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setSelectedTheme(th.id);
                      playAudioEffect("click");
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? "border-gold bg-gold/10"
                        : "border-border bg-surface-2/50 hover:border-gold/30 hover:bg-surface-2"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-foreground">{th.name}</div>
                      <div className="text-[11px] text-muted-foreground">{th.desc}</div>
                    </div>
                    {active && <Check className="size-4 text-gold" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 4: Account Credentials & Danger Zone */}
        <div className="panel p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Shield className="size-4 text-gold" /> Account & Security
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Connected to Django authentication server and local vault.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="user-moniker" className="text-xs font-medium text-foreground">
                Username / Moniker
              </label>
              <Input
                id="user-moniker"
                value={user.username}
                disabled
                className="border-border bg-surface-2 text-sm opacity-70 cursor-not-allowed"
              />
              <span className="text-[10px] text-muted-foreground">Permanent realm handle</span>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="user-email" className="text-xs font-medium text-foreground">
                Email Address
              </label>
              <Input
                id="user-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-border bg-surface-2 text-sm focus-visible:ring-gold"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-4">
            <div className="text-xs text-muted-foreground">
              Unique TaskNest Identification Token: <strong>{user.nsnId}</strong>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="border-destructive/40 text-destructive hover:bg-destructive/10 cursor-pointer text-xs"
            >
              <LogOut className="size-3.5 mr-1.5" /> Sign Out of Realm
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
