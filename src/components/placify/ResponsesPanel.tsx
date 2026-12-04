import { useEffect, useMemo, useState, type FormEvent } from "react";
import { MessageSquare, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import {
  QUICK_REPLY_CHIPS,
  RESPONSE_STATUSES,
  RESPONSES_UPDATED_EVENT,
  loadThreads,
  markThreadRead,
  sendThreadMessage,
  updateThreadStatus,
  type CandidateResponseStatus,
  type ConversationThread,
  type ParticipantRole,
} from "@/lib/responses-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function statusBadgeClass(status: CandidateResponseStatus): string {
  switch (status) {
    case "Shortlisted":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    case "Interview Scheduled":
      return "border-primary/40 bg-accent text-primary";
    case "Not Selected":
      return "border-destructive/40 bg-destructive/10 text-destructive";
    default:
      return "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300";
  }
}

export function ResponsesPanel({
  role,
  initialThreadId,
}: {
  role: ParticipantRole;
  initialThreadId?: string;
}) {
  const { profile } = useAuth();
  const [threads, setThreads] = useState<ConversationThread[]>(() => loadThreads());
  const [selectedId, setSelectedId] = useState<string>(() => {
    const loaded = loadThreads();
    if (initialThreadId && loaded.some((t) => t.id === initialThreadId)) {
      return initialThreadId;
    }
    return loaded[0]?.id ?? "";
  });
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (initialThreadId && threads.some((t) => t.id === initialThreadId)) {
      setSelectedId(initialThreadId);
    }
  }, [initialThreadId, threads]);

  useEffect(() => {
    const sync = () => setThreads(loadThreads());
    window.addEventListener(RESPONSES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RESPONSES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedId) ?? threads[0] ?? null,
    [threads, selectedId],
  );

  useEffect(() => {
    if (!activeThread) return;
    const unread = role === "seeker" ? activeThread.unreadForSeeker : activeThread.unreadForRecruiter;
    if (unread > 0) {
      setThreads(markThreadRead(activeThread.id, role));
    }
  }, [activeThread?.id, role]);

  const senderName =
    profile?.full_name ||
    (role === "recruiter" ? activeThread?.recruiterName || "Recruiter" : activeThread?.candidateName || "Candidate");

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    const updated = sendThreadMessage(activeThread.id, role, senderName, draft);
    setThreads(updated);
    setDraft("");
  };

  const handleQuickReply = (text: string) => {
    if (!activeThread) return;
    const updated = sendThreadMessage(activeThread.id, role, senderName, text);
    setThreads(updated);
    toast.success("Quick reply sent");
  };

  const handleStatusChange = (status: CandidateResponseStatus) => {
    if (!activeThread) return;
    const updated = updateThreadStatus(activeThread.id, status, senderName);
    setThreads(updated);
    toast.success(`Status updated to ${status}`);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      {/* Thread List */}
      <Card className="divide-y overflow-hidden">
        <div className="bg-muted/30 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {role === "recruiter" ? "Candidate Conversations" : "Recruiter Responses"} ({threads.length})
        </div>
        {threads.map((t) => {
          const active = activeThread?.id === t.id;
          const unread = role === "seeker" ? t.unreadForSeeker : t.unreadForRecruiter;
          const lastMsg = t.messages[t.messages.length - 1];
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSelectedId(t.id);
                setThreads(markThreadRead(t.id, role));
              }}
              className={`w-full p-4 text-left transition-colors ${
                active ? "bg-accent/40" : "hover:bg-muted/30"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">
                      {role === "recruiter" ? t.candidateName : t.companyName}
                    </span>
                    {unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                        {unread}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">{t.jobTitle}</div>
                </div>
                <Badge variant="outline" className={`shrink-0 text-[10px] ${statusBadgeClass(t.status)}`}>
                  {t.status}
                </Badge>
              </div>
              {lastMsg && (
                <p className="mt-2 truncate text-xs text-muted-foreground">{lastMsg.text}</p>
              )}
            </button>
          );
        })}
      </Card>

      {/* Active Chat Panel */}
      {activeThread ? (
        <Card className="flex min-h-[520px] flex-col justify-between overflow-hidden">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/20 px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">
                  {role === "recruiter" ? activeThread.candidateName : `${activeThread.recruiterName} · ${activeThread.companyName}`}
                </h2>
                {activeThread.matchScore !== undefined && (
                  <Badge variant="secondary" className="text-xs tabular-nums">
                    {activeThread.matchScore}% Match
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{activeThread.jobTitle}</p>
            </div>

            {role === "recruiter" ? (
              <Select
                value={activeThread.status}
                onValueChange={(v) => handleStatusChange(v as CandidateResponseStatus)}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RESPONSE_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Badge variant="outline" className={statusBadgeClass(activeThread.status)}>
                Status: {activeThread.status}
              </Badge>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {activeThread.messages.map((m) => {
              const isMine = m.senderRole === role;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                >
                  <div className="mb-1 text-[11px] text-muted-foreground">
                    {isMine ? "You" : m.senderName} · {m.timestamp}
                  </div>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMine
                        ? "bg-primary text-primary-foreground"
                        : "border bg-muted/40 text-foreground"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Composer + Quick Reply Chips */}
          <div className="space-y-3 border-t bg-muted/10 p-4">
            {role === "recruiter" && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-primary" />
                  Quick replies:
                </span>
                {QUICK_REPLY_CHIPS.map((chip) => (
                  <Button
                    key={chip.label}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-full text-xs"
                    onClick={() => handleQuickReply(chip.text)}
                  >
                    {chip.label}
                  </Button>
                ))}
              </div>
            )}

            <form onSubmit={handleSend} className="flex items-center gap-2">
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  role === "recruiter"
                    ? `Message ${activeThread.candidateName}…`
                    : `Reply to ${activeThread.recruiterName}…`
                }
              />
              <Button type="submit" disabled={!draft.trim()}>
                <Send className="mr-1.5 h-4 w-4" />
                Send
              </Button>
            </form>
          </div>
        </Card>
      ) : (
        <Card className="flex min-h-[400px] flex-col items-center justify-center p-10 text-center">
          <MessageSquare className="h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">Select a conversation to view messages.</p>
        </Card>
      )}
    </div>
  );
}
