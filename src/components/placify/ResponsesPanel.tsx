import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  QUICK_REPLY_CHIPS,
  RESPONSE_STATUSES,
  RESPONSES_UPDATED_EVENT,
  ensureThreadForApplicant,
  fetchUserThreads,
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

interface SeekerAppliedJobRow {
  id: string;
  job_id: string;
  match_score: number | null;
  jobs: {
    id: string;
    title: string;
    company: string;
    recruiter_id: string;
  } | null;
}

export function ResponsesPanel({
  role,
  initialThreadId,
}: {
  role: ParticipantRole;
  initialThreadId?: string;
}) {
  const { user, profile } = useAuth();
  const [threads, setThreads] = useState<ConversationThread[]>(() =>
    user ? loadThreads(user.id, role) : [],
  );
  const [selectedId, setSelectedId] = useState<string>(initialThreadId ?? "");
  const [draft, setDraft] = useState("");

  // Load seeker's applied jobs so they can start a message directly with any recruiter they applied to
  const { data: appliedJobs = [] } = useQuery({
    queryKey: ["seeker-applied-jobs-for-chat", user?.id],
    enabled: !!user && role === "seeker",
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("applications")
        .select("id, job_id, match_score, jobs(id, title, company, recruiter_id)")
        .eq("seeker_id", user.id)
        .order("created_at", { ascending: false });
      if (error || !data) return [];
      return data as unknown as SeekerAppliedJobRow[];
    },
  });

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchUserThreads(user.id, role).then((loaded) => {
      if (!active) return;
      setThreads(loaded);
      setSelectedId((prev) => {
        if (initialThreadId && loaded.some((t) => t.id === initialThreadId)) return initialThreadId;
        if (prev && loaded.some((t) => t.id === prev)) return prev;
        return loaded[0]?.id ?? "";
      });
    });

    const sync = () => {
      setThreads(loadThreads(user.id, role));
    };
    window.addEventListener(RESPONSES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      active = false;
      window.removeEventListener(RESPONSES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [user?.id, role, initialThreadId]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedId) ?? threads[0] ?? null,
    [threads, selectedId],
  );

  useEffect(() => {
    if (!activeThread || !user) return;
    const unread = role === "seeker" ? activeThread.unreadForSeeker : activeThread.unreadForRecruiter;
    if (unread > 0) {
      markThreadRead(activeThread.id, role).then(() => {
        setThreads(loadThreads(user.id, role));
      });
    }
  }, [activeThread?.id, role, user?.id]);

  const senderName =
    profile?.full_name ||
    (role === "recruiter"
      ? activeThread?.recruiterName || "Recruiter"
      : activeThread?.candidateName || "Candidate");

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim() || !user) return;
    const text = draft;
    setDraft("");
    await sendThreadMessage(activeThread.id, role, senderName, text, user.id);
    setThreads(loadThreads(user.id, role));
  };

  const handleQuickReply = async (text: string) => {
    if (!activeThread || !user) return;
    await sendThreadMessage(activeThread.id, role, senderName, text, user.id);
    setThreads(loadThreads(user.id, role));
    toast.success("Quick reply sent");
  };

  const handleStatusChange = async (status: CandidateResponseStatus) => {
    if (!activeThread || !user) return;
    await updateThreadStatus(activeThread.id, status, senderName, user.id);
    setThreads(loadThreads(user.id, role));
    toast.success(`Status updated to ${status}`);
  };

  const handleStartConversationWithRecruiter = (app: SeekerAppliedJobRow) => {
    if (!user || !app.jobs) return;
    const thread = ensureThreadForApplicant({
      recruiterId: app.jobs.recruiter_id,
      seekerId: user.id,
      jobId: app.jobs.id,
      applicationId: app.id,
      candidateName: profile?.full_name || user.email || "Candidate",
      jobTitle: app.jobs.title,
      companyName: app.jobs.company,
      recruiterName: `${app.jobs.company} Hiring Team`,
      matchScore: app.match_score,
    });
    setThreads(loadThreads(user.id, role));
    setSelectedId(thread.id);
  };

  const unmessagedAppliedJobs = useMemo(() => {
    if (role !== "seeker") return [];
    const existingAppIds = new Set(threads.map((t) => t.applicationId).filter(Boolean));
    const existingJobIds = new Set(threads.map((t) => t.jobId).filter(Boolean));
    return appliedJobs.filter(
      (a) => a.jobs && !existingAppIds.has(a.id) && !existingJobIds.has(a.job_id),
    );
  }, [role, threads, appliedJobs]);

  if (threads.length === 0) {
    return (
      <div className="space-y-4">
        <Card className="flex min-h-[320px] flex-col items-center justify-center p-10 text-center">
          <MessageSquare className="h-9 w-9 text-muted-foreground" />
          <h2 className="mt-3 text-lg font-semibold">No messages found</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            {role === "recruiter"
              ? "When candidates message you or you message an applicant from the Applicants tab, conversations will appear here."
              : "You don't have any recruiter messages yet. Start a conversation for any job you've applied to below."}
          </p>
        </Card>

        {role === "seeker" && unmessagedAppliedJobs.length > 0 && (
          <Card className="p-5">
            <h3 className="text-sm font-semibold">Message a Recruiter for Your Applied Jobs</h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {unmessagedAppliedJobs.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{app.jobs?.title}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {app.jobs?.company}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStartConversationWithRecruiter(app)}
                  >
                    Message
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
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
                onClick={async () => {
                  setSelectedId(t.id);
                  await markThreadRead(t.id, role);
                  if (user) setThreads(loadThreads(user.id, role));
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
                    {role === "recruiter"
                      ? activeThread.candidateName
                      : `${activeThread.recruiterName} · ${activeThread.companyName}`}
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
              {activeThread.messages.length === 0 ? (
                <div className="flex h-full items-center justify-center py-12 text-center text-sm text-muted-foreground">
                  Send a message below to start the conversation.
                </div>
              ) : (
                activeThread.messages.map((m) => {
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
                })
              )}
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
        ) : null}
      </div>

      {role === "seeker" && unmessagedAppliedJobs.length > 0 && (
        <Card className="p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Start a Conversation for Other Applied Jobs
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {unmessagedAppliedJobs.map((app) => (
              <Button
                key={app.id}
                size="sm"
                variant="outline"
                onClick={() => handleStartConversationWithRecruiter(app)}
              >
                Message {app.jobs?.company} ({app.jobs?.title})
              </Button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
