import { createFileRoute } from "@tanstack/react-router";
import { Check, Search, UserPlus, X } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/nsn/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_USER, getCurrentUser, type AuthUser } from "@/lib/auth-store";
import {
  fetchFriendsDataApi,
  respondFriendRequestApi,
  searchUsersApi,
  sendFriendRequestApi,
  type FriendEntry,
  type IncomingFriendRequest,
  type OutgoingFriendRequest,
  type SearchedUser,
} from "@/lib/social-store";
import { playAudioEffect } from "@/lib/rewards";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/friends")({
  head: () => ({
    meta: [
      { title: "Friends — TaskNest" },
      {
        name: "description",
        content: "Add challengers by their 7-digit TaskNest ID, accept requests and see who is focusing.",
      },
      { property: "og:title", content: "Friends — TaskNest" },
      { property: "og:description", content: "Add friends with a 7-digit TaskNest ID." },
    ],
  }),
  component: FriendsPage,
});

const statusTone: Record<string, string> = {
  online: "bg-jade",
  focusing: "bg-gold",
  offline: "bg-muted-foreground",
};

function FriendsPage() {
  const [currentUser, setCurrentUser] = useState<AuthUser>(DEFAULT_USER);
  const [friendsList, setFriendsList] = useState<FriendEntry[]>([]);
  const [incoming, setIncoming] = useState<IncomingFriendRequest[]>([]);
  const [outgoing, setOutgoing] = useState<OutgoingFriendRequest[]>([]);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const loadFriends = async () => {
    setLoading(true);
    try {
      const data = await fetchFriendsDataApi();
      setRequiresAuth(Boolean(data.requiresAuth));
      setFriendsList(data.friends || []);
      setIncoming(data.incomingRequests || []);
      setOutgoing(data.outgoingRequests || []);
    } catch (e) {
      console.error("Failed to fetch friends:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentUser(getCurrentUser());
    loadFriends();
    const sync = () => {
      setCurrentUser(getCurrentUser());
      loadFriends();
    };
    window.addEventListener("nsn_user_updated", sync);
    return () => window.removeEventListener("nsn_user_updated", sync);
  }, []);

  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 1) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const results = await searchUsersApi(clean);
      setSearchResults(results);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const showNotice = (kind: "ok" | "err", text: string) => {
    setFeedback({ kind, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSendRequest = async (identifier?: string) => {
    const target = (identifier ?? query).trim();
    if (!target) {
      showNotice("err", "Enter a 7-digit TaskNest ID or username.");
      return;
    }
    try {
      const res = await sendFriendRequestApi(target);
      playAudioEffect("chime");
      showNotice("ok", res.message);
      setQuery("");
      setSearchResults([]);
      await loadFriends();
    } catch (err) {
      showNotice("err", err instanceof Error ? err.message : "Could not send request.");
    }
  };

  const handleRespond = async (requestId: string, action: "accept" | "reject") => {
    try {
      const res = await respondFriendRequestApi(requestId, action);
      playAudioEffect(action === "accept" ? "chime" : "click");
      showNotice("ok", res.message);
      await loadFriends();
    } catch (err) {
      showNotice("err", err instanceof Error ? err.message : "Action failed.");
    }
  };

  return (
    <AppShell>
      <PageHeader
        title="Friends"
        subtitle={`Your TaskNest ID is ${currentUser.nsnId} — share it so teammates can add you.`}
      />

      {feedback && (
        <div
          className={cn(
            "mb-4 rounded-lg border px-4 py-2.5 text-xs",
            feedback.kind === "ok"
              ? "border-jade/50 bg-jade/10 text-jade"
              : "border-ember/50 bg-ember/10 text-ember"
          )}
        >
          {feedback.text}
        </div>
      )}

      {requiresAuth ? (
        <div className="panel p-8 text-center text-sm text-muted-foreground">
          Please sign in with an account to search users and manage friend requests.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            {/* Search / Send Friend Request */}
            <div className="panel p-4 space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendRequest();
                }}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by username or 7-digit TaskNest ID"
                    className="bg-surface-2 pl-9"
                  />
                </div>
                <Button
                  type="submit"
                  className="bg-gold text-primary-foreground hover:bg-gold-soft cursor-pointer"
                >
                  <UserPlus className="size-4 mr-1.5" /> Send Request
                </Button>
              </form>

              {searchResults.length > 0 && (
                <div className="border-t border-border/60 pt-2.5 space-y-2">
                  <div className="text-[11px] text-muted-foreground">Matching Registered Users</div>
                  {searchResults.map((u) => (
                    <div
                      key={u.nsnId}
                      className="flex items-center justify-between rounded-md border border-border/60 bg-surface-2/60 px-3 py-2"
                    >
                      <div>
                        <div className="text-xs font-semibold text-foreground">
                          {u.name} <span className="text-muted-foreground">(@{u.username})</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {u.title} · ID {u.nsnId}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSendRequest(u.nsnId)}
                        className="h-7 text-xs border-gold/40 text-gold hover:bg-gold/10 cursor-pointer"
                      >
                        <UserPlus className="size-3 mr-1" /> Add
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Friends List */}
            <div className="panel p-5">
              <h2 className="text-base font-semibold text-foreground">
                Your Friends ({friendsList.length})
              </h2>
              {loading ? (
                <p className="mt-3 text-xs text-muted-foreground">Loading friends...</p>
              ) : friendsList.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  No friends yet. Search by username or share your 7-digit TaskNest ID ({currentUser.nsnId}).
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {friendsList.map((f) => (
                    <li key={f.nsnId} className="flex items-center gap-3">
                      <span className="relative grid size-10 place-items-center rounded-full border border-border bg-surface-2 text-[11px] font-semibold text-gold">
                        {f.name.slice(0, 2).toUpperCase()}
                        <span
                          className={cn(
                            "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border border-surface",
                            statusTone[f.status] || "bg-jade"
                          )}
                        />
                      </span>
                      <div>
                        <div className="text-sm font-medium text-foreground">{f.name}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {f.title} · ID {f.nsnId}
                        </div>
                      </div>
                      <span className="ml-auto text-[11px] capitalize text-jade">{f.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Requests Panel */}
          <div className="space-y-5">
            <div className="panel p-5">
              <h2 className="text-base font-semibold text-foreground">
                Incoming Requests ({incoming.length})
              </h2>
              {incoming.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">No pending friend requests.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {incoming.map((r) => (
                    <li key={r.id} className="flex items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-foreground">{r.name}</div>
                        <div className="text-[11px] text-muted-foreground">
                          @{r.username} · ID {r.nsnId}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRespond(r.id, "accept")}
                        aria-label="Accept friend request"
                        className="grid size-8 place-items-center rounded-md border border-jade/40 text-jade hover:bg-jade/10 cursor-pointer"
                      >
                        <Check className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRespond(r.id, "reject")}
                        aria-label="Decline friend request"
                        className="grid size-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-ember cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {outgoing.length > 0 && (
              <div className="panel p-5">
                <h2 className="text-sm font-semibold text-foreground">
                  Sent Requests ({outgoing.length})
                </h2>
                <ul className="mt-3 space-y-2">
                  {outgoing.map((r) => (
                    <li key={r.id} className="flex items-center justify-between text-xs">
                      <span className="text-foreground">{r.name}</span>
                      <span className="text-[11px] text-muted-foreground">Pending · ID {r.nsnId}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
