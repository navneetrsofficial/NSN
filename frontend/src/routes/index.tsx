import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { useState } from "react";

import heroCastle from "@/assets/hero-castle.jpg";
import { NsnLogo } from "@/components/nsn/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginUser } from "@/lib/auth-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NSN — Plan. Focus. Grow." },
      {
        name: "description",
        content:
          "NSN is a Not-So-Normal to-do list: a gothic productivity RPG with pets, boss battles, focus mode and verified team projects.",
      },
      { property: "og:title", content: "NSN — Plan. Focus. Grow." },
      {
        property: "og:description",
        content:
          "Turn your goals into an adventure. Personal productivity RPG plus a real team collaboration workspace.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanId = identifier.trim();
    const cleanPw = password.trim();

    if (!cleanId || !cleanPw) {
      setErrorMessage("Please enter your username and password.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginUser({ username: cleanId, password: cleanPw });
      if (result.success) {
        router.navigate({ to: "/dashboard" });
      } else {
        setErrorMessage(
          result.error || "Account not found. Please create an account first to begin your adventure."
        );
      }
    } catch {
      setErrorMessage("Account not found. Please create an account first.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      <img
        src={heroCastle}
        alt="A cloaked figure overlooking a moonlit gothic city"
        width={1280}
        height={1600}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="noir-veil absolute inset-0" />

      <div className="relative z-10 flex min-h-screen flex-col px-6 py-6 sm:px-12">
        <NsnLogo />

        <div className="flex flex-1 flex-col items-start justify-end gap-12 py-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md">
            <h1 className="font-display text-4xl leading-tight text-foreground sm:text-5xl">
              Plan. Focus. Grow.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Turn your goals into an adventure. With your pet, your team and a world of
              possibilities.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-xl border border-border/70 bg-background/85 p-6 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-foreground">Welcome Back</h2>
              <ShieldCheck className="size-5 text-gold/70" />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Sign in with your verified NSN credentials
            </p>

            {errorMessage && (
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-ember/40 bg-ember/10 p-3 text-xs text-foreground animate-in fade-in slide-in-from-top-1 duration-200">
                <AlertCircle className="size-4 shrink-0 text-ember mt-0.5" />
                <div className="flex-1 leading-relaxed">
                  {errorMessage}
                  <div className="mt-2">
                    <Link
                      to="/onboarding"
                      className="font-medium text-gold underline underline-offset-2 hover:text-gold-soft"
                    >
                      Click here to create an account &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            )}

            <form className="mt-4 space-y-3.5" onSubmit={handleSubmit}>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                  Username or NSN ID
                </label>
                <Input
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter username"
                  className="mt-1 bg-surface"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                  Password
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 bg-surface"
                  disabled={isLoading}
                />
              </div>

              <div className="text-right">
                <button type="button" className="text-[11px] text-muted-foreground hover:text-gold">
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gold py-2.5 text-primary-foreground font-medium hover:bg-gold-soft transition-all shadow-md"
              >
                {isLoading ? "Verifying..." : "Sign In"}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="h-px flex-1 bg-border/60" />
              New Challenger?
              <span className="h-px flex-1 bg-border/60" />
            </div>

            {/* Big Create Account Button replacing the old OAuth buttons */}
            <Link to="/onboarding" className="block w-full">
              <Button
                type="button"
                variant="outline"
                className="w-full border-gold/40 bg-surface/80 py-2.5 text-sm font-medium text-gold hover:border-gold hover:bg-gold/10 transition-all flex items-center justify-center gap-2"
              >
                Create New Account
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
