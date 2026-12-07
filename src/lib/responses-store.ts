import { supabase } from "@/integrations/supabase/client";

export const RESPONSE_STATUSES = [
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Not Selected",
] as const;

export type CandidateResponseStatus = (typeof RESPONSE_STATUSES)[number];

export type ParticipantRole = "recruiter" | "seeker";

export interface ChatMessage {
  id: string;
  senderRole: ParticipantRole;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface ConversationThread {
  id: string;
  recruiterId?: string;
  seekerId?: string;
  jobId?: string;
  applicationId?: string;
  candidateName: string;
  recruiterName: string;
  companyName: string;
  jobTitle: string;
  matchScore?: number;
  status: CandidateResponseStatus;
  unreadForSeeker: number;
  unreadForRecruiter: number;
  messages: ChatMessage[];
}

export const QUICK_REPLY_CHIPS = [
  {
    label: "Shortlisted! When are you free for a call?",
    text: "Hi! Your profile has been shortlisted. When are you free for a quick 20-minute intro call this week?",
  },
  {
    label: "Interview Invite",
    text: "We'd love to invite you to the next technical interview round. Please share your availability for tomorrow or Thursday.",
  },
  {
    label: "Thank you for applying",
    text: "Thank you for applying! Our hiring team is currently reviewing your resume and will follow up with next steps shortly.",
  },
] as const;

const STORAGE_KEY = "skillsync_responses_threads_v2";
export const RESPONSES_UPDATED_EVENT = "skillsync:responses-updated";

function notifyUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(RESPONSES_UPDATED_EVENT));
  }
}

export function loadAllLocalThreads(): ConversationThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ConversationThread[]) : [];
  } catch {
    return [];
  }
}

export function loadThreads(userId?: string, role?: ParticipantRole): ConversationThread[] {
  const all = loadAllLocalThreads();
  if (!userId || !role) return all;
  return all.filter((t) =>
    role === "recruiter" ? t.recruiterId === userId : t.seekerId === userId,
  );
}

export function saveAllLocalThreads(threads: ConversationThread[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    notifyUpdated();
  } catch {
    // ignore storage quota errors
  }
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

interface DbResponseRow {
  id: string;
  thread_id: string;
  application_id: string | null;
  job_id: string | null;
  recruiter_id: string;
  seeker_id: string;
  candidate_name: string;
  recruiter_name: string;
  company_name: string;
  job_title: string;
  match_score: number | null;
  status: string;
  sender_id: string;
  sender_role: string;
  sender_name: string;
  body: string;
  read_by_recruiter: boolean;
  read_by_seeker: boolean;
  created_at: string;
}

function groupRowsToThreads(rows: DbResponseRow[]): ConversationThread[] {
  const map = new Map<string, ConversationThread>();
  for (const row of rows) {
    const existing = map.get(row.thread_id);
    const msg: ChatMessage = {
      id: row.id,
      senderRole: row.sender_role === "recruiter" ? "recruiter" : "seeker",
      senderName: row.sender_name || (row.sender_role === "recruiter" ? row.recruiter_name : row.candidate_name),
      text: row.body,
      timestamp: new Date(row.created_at).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }),
    };

    if (!existing) {
      map.set(row.thread_id, {
        id: row.thread_id,
        recruiterId: row.recruiter_id,
        seekerId: row.seeker_id,
        jobId: row.job_id ?? undefined,
        applicationId: row.application_id ?? undefined,
        candidateName: row.candidate_name,
        recruiterName: row.recruiter_name,
        companyName: row.company_name,
        jobTitle: row.job_title,
        matchScore: row.match_score ?? undefined,
        status: (RESPONSE_STATUSES.includes(row.status as CandidateResponseStatus)
          ? row.status
          : "Under Review") as CandidateResponseStatus,
        unreadForRecruiter: row.sender_role === "seeker" && !row.read_by_recruiter ? 1 : 0,
        unreadForSeeker: row.sender_role === "recruiter" && !row.read_by_seeker ? 1 : 0,
        messages: [msg],
      });
    } else {
      existing.status = (RESPONSE_STATUSES.includes(row.status as CandidateResponseStatus)
        ? row.status
        : existing.status) as CandidateResponseStatus;
      if (row.sender_role === "seeker" && !row.read_by_recruiter) {
        existing.unreadForRecruiter += 1;
      }
      if (row.sender_role === "recruiter" && !row.read_by_seeker) {
        existing.unreadForSeeker += 1;
      }
      existing.messages.push(msg);
    }
  }
  return Array.from(map.values()).reverse();
}

export async function fetchUserThreads(
  userId: string,
  role: ParticipantRole,
): Promise<ConversationThread[]> {
  const localForUser = loadThreads(userId, role);

  try {
    const column = role === "recruiter" ? "recruiter_id" : "seeker_id";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from("responses_messages")
      .select("*")
      .eq(column, userId)
      .order("created_at", { ascending: true });

    if (error || !Array.isArray(data)) {
      return localForUser;
    }

    const remoteThreads = groupRowsToThreads(data as DbResponseRow[]);
    // Merge any local-only threads that haven't had a message sent to DB yet
    const remoteIds = new Set(remoteThreads.map((t) => t.id));
    const merged = [
      ...remoteThreads,
      ...localForUser.filter((t) => !remoteIds.has(t.id) && t.messages.length > 0),
    ];

    // Sync merged into local storage for this user
    const others = loadAllLocalThreads().filter((t) =>
      role === "recruiter" ? t.recruiterId !== userId : t.seekerId !== userId,
    );
    saveAllLocalThreads([...merged, ...others]);
    return merged;
  } catch {
    return localForUser;
  }
}

export async function sendThreadMessage(
  threadId: string,
  senderRole: ParticipantRole,
  senderName: string,
  text: string,
  senderId?: string,
): Promise<ConversationThread[]> {
  const trimmed = text.trim();
  const all = loadAllLocalThreads();
  if (!trimmed) return all;

  const target = all.find((t) => t.id === threadId);
  const msg: ChatMessage = {
    id: `msg-${Date.now()}`,
    senderRole,
    senderName,
    text: trimmed,
    timestamp: `Today · ${formatCurrentTime()}`,
  };

  const next = all.map((t) => {
    if (t.id !== threadId) return t;
    return {
      ...t,
      unreadForSeeker: senderRole === "recruiter" ? t.unreadForSeeker + 1 : 0,
      unreadForRecruiter: senderRole === "seeker" ? t.unreadForRecruiter + 1 : 0,
      messages: [...t.messages, msg],
    };
  });
  saveAllLocalThreads(next);

  if (target && target.recruiterId && target.seekerId && senderId) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from("responses_messages").insert({
        thread_id: target.id,
        application_id: target.applicationId || null,
        job_id: target.jobId || null,
        recruiter_id: target.recruiterId,
        seeker_id: target.seekerId,
        candidate_name: target.candidateName,
        recruiter_name: target.recruiterName,
        company_name: target.companyName,
        job_title: target.jobTitle,
        match_score: target.matchScore ?? null,
        status: target.status,
        sender_id: senderId,
        sender_role: senderRole,
        sender_name: senderName,
        body: trimmed,
        read_by_recruiter: senderRole === "recruiter",
        read_by_seeker: senderRole === "seeker",
      });
    } catch {
      // keep local state if remote table is not yet migrated
    }
  }

  return next;
}

export async function updateThreadStatus(
  threadId: string,
  status: CandidateResponseStatus,
  recruiterName = "Recruiter",
  recruiterId?: string,
): Promise<ConversationThread[]> {
  const all = loadAllLocalThreads();
  const target = all.find((t) => t.id === threadId);
  const statusText = `Application status updated to "${status}".`;
  const systemNote: ChatMessage = {
    id: `status-${Date.now()}`,
    senderRole: "recruiter",
    senderName: recruiterName,
    text: statusText,
    timestamp: `Today · ${formatCurrentTime()}`,
  };

  const next = all.map((t) => {
    if (t.id !== threadId) return t;
    return {
      ...t,
      status,
      unreadForSeeker: t.unreadForSeeker + 1,
      messages: [...t.messages, systemNote],
    };
  });
  saveAllLocalThreads(next);

  if (target && target.recruiterId && target.seekerId && recruiterId) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from("responses_messages").insert({
        thread_id: target.id,
        application_id: target.applicationId || null,
        job_id: target.jobId || null,
        recruiter_id: target.recruiterId,
        seeker_id: target.seekerId,
        candidate_name: target.candidateName,
        recruiter_name: target.recruiterName,
        company_name: target.companyName,
        job_title: target.jobTitle,
        match_score: target.matchScore ?? null,
        status,
        sender_id: recruiterId,
        sender_role: "recruiter",
        sender_name: recruiterName,
        body: statusText,
        read_by_recruiter: true,
        read_by_seeker: false,
      });
    } catch {
      // ignore if table not migrated yet
    }
  }

  return next;
}

export async function markThreadRead(
  threadId: string,
  viewerRole: ParticipantRole,
): Promise<ConversationThread[]> {
  const all = loadAllLocalThreads();
  let changed = false;
  const next = all.map((t) => {
    if (t.id !== threadId) return t;
    if (viewerRole === "seeker" && t.unreadForSeeker > 0) {
      changed = true;
      return { ...t, unreadForSeeker: 0 };
    }
    if (viewerRole === "recruiter" && t.unreadForRecruiter > 0) {
      changed = true;
      return { ...t, unreadForRecruiter: 0 };
    }
    return t;
  });
  if (changed) {
    saveAllLocalThreads(next);
    try {
      const col = viewerRole === "seeker" ? "read_by_seeker" : "read_by_recruiter";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any)
        .from("responses_messages")
        .update({ [col]: true })
        .eq("thread_id", threadId);
    } catch {
      // ignore
    }
  }
  return next;
}

export function getUnreadCount(viewerRole: ParticipantRole, userId?: string): number {
  const threads = loadThreads(userId, viewerRole);
  return threads.reduce(
    (sum, t) => sum + (viewerRole === "seeker" ? t.unreadForSeeker : t.unreadForRecruiter),
    0,
  );
}

export function ensureThreadForApplicant(params: {
  recruiterId: string;
  seekerId: string;
  jobId?: string;
  applicationId?: string;
  candidateName: string;
  jobTitle: string;
  companyName?: string;
  recruiterName?: string;
  matchScore?: number | null;
}): ConversationThread {
  const all = loadAllLocalThreads();
  const threadId = params.applicationId
    ? `app-${params.applicationId}`
    : `pair-${params.recruiterId}-${params.seekerId}-${params.jobId || "general"}`;

  const existing = all.find(
    (t) =>
      t.id === threadId ||
      (t.recruiterId === params.recruiterId &&
        t.seekerId === params.seekerId &&
        t.jobTitle.toLowerCase() === params.jobTitle.toLowerCase()),
  );
  if (existing) return existing;

  const created: ConversationThread = {
    id: threadId,
    recruiterId: params.recruiterId,
    seekerId: params.seekerId,
    jobId: params.jobId,
    applicationId: params.applicationId,
    candidateName: params.candidateName,
    recruiterName: params.recruiterName || "Hiring Team",
    companyName: params.companyName || "Skill Sync Partner",
    jobTitle: params.jobTitle,
    matchScore: params.matchScore ?? undefined,
    status: "Under Review",
    unreadForSeeker: 0,
    unreadForRecruiter: 0,
    messages: [],
  };
  saveAllLocalThreads([created, ...all]);
  return created;
}
