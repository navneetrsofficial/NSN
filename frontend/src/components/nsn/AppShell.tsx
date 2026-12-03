import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ListChecks,
  Timer,
  PawPrint,
  BarChart3,
  FolderKanban,
  Users,
  UserPlus,
  User,
  Settings,
  Swords,
  Bell,
  Sparkles,
  CheckCheck,
  Flame,
  Trophy,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  fetchNotifications,
  markNotificationRead,
  type NotificationItem,
} from "@/lib/activity-store";
import { DEFAULT_USER, getCurrentUser, getAvatarImage, type AuthUser } from "@/lib/auth-store";
import { subscribeRewards, type RewardPopup } from "@/lib/rewards";
import { cn } from "@/lib/utils";

type NavItem = { label: string; to: string; icon: LucideIcon };

const groups: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Personal",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { label: "My Tasks", to: "/tasks", icon: ListChecks },
      { label: "Focus Mode", to: "/focus", icon: Timer },
      { label: "My Pet", to: "/pet", icon: PawPrint },
      { label: "Boss Battles", to: "/bosses", icon: Swords },
      { label: "Analytics", to: "/analytics", icon: BarChart3 },
    ],
  },
  {
    heading: "Collaboration",
    items: [
      { label: "Projects", to: "/projects", icon: FolderKanban },
      { label: "Teams", to: "/teams", icon: Users },
      { label: "Friends", to: "/friends", icon: UserPlus },
    ],
  },
  {
    heading: "Account",
    items: [
      { label: "Profile", to: "/profile", icon: User },
      { label: "Settings", to: "/settings", icon: Settings },
    ],
  },
];

export function NsnLogo({ sub = true }: { sub?: boolean }) {
  return (
    <Link to="/" className="block">
      <div className="font-display text-xl tracking-[0.18em] text-foreground">
        Task<span className="gold-text">Nest</span>
      </div>
      {sub && (
        <div className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          PLAN · FOCUS · PROGRESS · CONNECT
        </div>
      )}
    </Link>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl text-foreground sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function formatNotificationTime(iso: string): string {
  if (!iso) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [currentUser, setCurrentUser] = useState<AuthUser>(DEFAULT_USER);
  const [popups, setPopups] = useState<RewardPopup[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  const loadNotifications = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoadingNotifs(true);
    const data = await fetchNotifications();
    setNotifications(data.notifications);
    setUnreadCount(data.unread_count);
    if (showSpinner) setLoadingNotifs(false);
  }, []);

  useEffect(() => {
    setCurrentUser(getCurrentUser());
    void loadNotifications();

    const handleUpdate = () => {
      setCurrentUser(getCurrentUser());
      void loadNotifications();
    };
    const handleNotifUpdate = () => {
      void loadNotifications();
    };

    window.addEventListener("nsn_user_updated", handleUpdate);
    window.addEventListener("nsn_notifications_updated", handleNotifUpdate);

    const pollTimer = setInterval(() => {
      void loadNotifications();
    }, 30000);

    const unsub = subscribeRewards((reward) => {
      setPopups((prev) => [...prev, reward]);
      setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== reward.id));
      }, 2600);
    });

    return () => {
      window.removeEventListener("nsn_user_updated", handleUpdate);
      window.removeEventListener("nsn_notifications_updated", handleNotifUpdate);
      clearInterval(pollTimer);
      unsub();
    };
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await markNotificationRead();
  };

  const handleMarkOneRead = async (item: NotificationItem) => {
    if (item.is_read) return;
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
    await markNotificationRead(item.id);
  };

  const avatarImg = getAvatarImage(currentUser.avatarId);

  return (
    <div className="relative flex min-h-screen w-full bg-background">
      {/* Floating Animated Reward Toasts */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {popups.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 rounded-xl border border-gold/60 bg-surface/95 px-4 py-3 shadow-2xl shadow-gold/20 backdrop-blur-md animate-in slide-in-from-top-3 fade-in duration-300"
          >
            <div className="grid size-8 place-items-center rounded-full bg-gold/20 text-gold">
              <Sparkles className="size-4 animate-spin-slow" />
            </div>
            <div>
              <div className="text-xs font-semibold text-foreground">
                {p.message || "Quest Triumph!"}
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold">
                <span className="text-gold">+{p.xp} XP</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-amber-400">+{p.gold} Gold</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="px-5 py-5">
          <NsnLogo />
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
          {groups.map((group) => (
            <div key={group.heading}>
              <div className="px-2 pb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
                {group.heading}
              </div>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    pathname === item.to || pathname.startsWith(item.to + "/");
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                          active
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                        )}
                      >
                        <item.icon
                          className={cn("size-4", active && "text-gold")}
                          strokeWidth={1.75}
                        />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="m-3 rounded-lg border border-sidebar-border bg-surface px-3 py-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Level {currentUser.level}</span>
            <span>
              {currentUser.xp}/{currentUser.xpToNext} XP
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-gold transition-all duration-500"
              style={{ width: `${Math.min(100, (currentUser.xp / currentUser.xpToNext) * 100)}%` }}
            />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-border bg-background/85 px-5 py-3 backdrop-blur">
          <div className="lg:hidden">
            <NsnLogo sub={false} />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <Popover
              open={notifOpen}
              onOpenChange={(open) => {
                setNotifOpen(open);
                if (open) void loadNotifications(notifications.length === 0);
              }}
            >
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="relative cursor-pointer rounded-md p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  aria-label="Notifications"
                >
                  <Bell className="size-4" strokeWidth={1.75} />
                  {unreadCount > 0 && (
                    <span
                      data-testid="unread-badge"
                      className="absolute -right-0.5 -top-0.5 flex min-w-4 h-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-black"
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="w-80 sm:w-96 border-border bg-surface p-0 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    disabled={unreadCount === 0}
                    className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-gold transition-colors hover:bg-gold/10 disabled:cursor-default disabled:opacity-40"
                  >
                    <CheckCheck className="size-3.5" />
                    Mark all read
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-border/60">
                  {loadingNotifs ? (
                    <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                      Loading notifications...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <Bell className="mx-auto size-6 text-muted-foreground/50" />
                      <p className="mt-2 text-xs font-medium text-foreground">All caught up</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Friend requests, project invites, level-ups, and quest updates appear here.
                      </p>
                    </div>
                  ) : (
                    notifications.map((item) => {
                      const Icon =
                        item.notification_type === "streak"
                          ? Flame
                          : item.notification_type === "achievement"
                          ? Trophy
                          : item.notification_type === "quest"
                          ? CheckCircle2
                          : Sparkles;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => void handleMarkOneRead(item)}
                          className={cn(
                            "flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2/80",
                            !item.is_read && "bg-gold/[0.04]"
                          )}
                        >
                          <div
                            className={cn(
                              "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border",
                              !item.is_read
                                ? "border-gold/40 bg-gold/15 text-gold"
                                : "border-border bg-surface-2 text-muted-foreground"
                            )}
                          >
                            <Icon className="size-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={cn(
                                  "truncate text-xs font-medium",
                                  !item.is_read ? "text-foreground" : "text-muted-foreground"
                                )}
                              >
                                {item.title}
                              </span>
                              <span className="shrink-0 text-[10px] text-muted-foreground/80">
                                {formatNotificationTime(item.created_at)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                              {item.message}
                            </p>
                          </div>
                          {!item.is_read && (
                            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </PopoverContent>
            </Popover>
            <Link to="/profile" className="flex items-center gap-2.5 pl-1 group">
              <div className="hidden text-right sm:block">
                <div className="text-sm font-medium leading-tight text-foreground group-hover:text-gold transition-colors">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-muted-foreground">ID: {currentUser.nsnId}</div>
              </div>
              <div className="size-9 overflow-hidden rounded-full border border-gold/50 bg-surface-2 ring-1 ring-gold/20 shadow-sm transition-transform group-hover:scale-105">
                <img
                  src={avatarImg}
                  alt={currentUser.name}
                  className="size-full object-cover"
                />
              </div>
            </Link>
          </div>
        </header>

        <div className="lg:hidden">
          <div className="flex gap-1 overflow-x-auto border-b border-border px-3 py-2">
            {groups.flatMap((g) => g.items).map((item) => {
              const active = pathname === item.to || pathname.startsWith(item.to + "/");
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "whitespace-nowrap rounded-md px-3 py-1.5 text-xs transition-colors",
                    active ? "bg-secondary text-foreground font-medium" : "text-muted-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <main className="flex-1 px-5 py-6 sm:px-7 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
        {Icon && <Icon className="size-4 text-gold" strokeWidth={1.75} />}
      </div>
      <div className="mt-3 font-display text-2xl text-foreground">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function Meter({
  label,
  value,
  max = 100,
  tone = "gold",
}: {
  label: string;
  value: number;
  max?: number;
  tone?: "gold" | "jade" | "ember" | "arcane";
}) {
  const colors: Record<string, string> = {
    gold: "bg-gold",
    jade: "bg-jade",
    ember: "bg-ember",
    arcane: "bg-violet-arcane",
  };
  return (
    <div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span>
          {value}/{max}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-all duration-500", colors[tone])}
          style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}
