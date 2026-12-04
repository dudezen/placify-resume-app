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

const STORAGE_KEY = "skillsync_responses_threads_v1";
export const RESPONSES_UPDATED_EVENT = "skillsync:responses-updated";

const SEED_THREADS: ConversationThread[] = [
  {
    id: "thread-alex-cloudscale",
    candidateName: "Alex Rivera",
    recruiterName: "Maya Lin",
    companyName: "CloudScale Labs",
    jobTitle: "Frontend Engineer (React + TypeScript)",
    matchScore: 88,
    status: "Shortlisted",
    unreadForSeeker: 1,
    unreadForRecruiter: 0,
    messages: [
      {
        id: "msg-1",
        senderRole: "recruiter",
        senderName: "Maya Lin",
        text: "Hi Alex! Thanks for applying to our Frontend Engineer role. Your React & TypeScript projects stood out—our team has shortlisted your profile.",
        timestamp: "Yesterday · 2:15 PM",
      },
      {
        id: "msg-2",
        senderRole: "seeker",
        senderName: "Alex Rivera",
        text: "Thank you so much, Maya! Really excited about CloudScale Labs. Looking forward to the next steps.",
        timestamp: "Yesterday · 4:40 PM",
      },
      {
        id: "msg-3",
        senderRole: "recruiter",
        senderName: "Maya Lin",
        text: "Shortlisted! When are you free for a 20-minute intro call with our engineering lead?",
        timestamp: "Today · 10:05 AM",
      },
    ],
  },
  {
    id: "thread-priya-finflow",
    candidateName: "Priya Sharma",
    recruiterName: "Jordan Patel",
    companyName: "FinFlow Systems",
    jobTitle: "Full-Stack Software Engineer",
    matchScore: 82,
    status: "Interview Scheduled",
    unreadForSeeker: 1,
    unreadForRecruiter: 0,
    messages: [
      {
        id: "msg-4",
        senderRole: "recruiter",
        senderName: "Jordan Patel",
        text: "Hi Priya, we reviewed your application for the Full-Stack Software Engineer role and scheduled your technical screen for Friday at 11:00 AM.",
        timestamp: "Today · 9:30 AM",
      },
    ],
  },
];

function notifyUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(RESPONSES_UPDATED_EVENT));
  }
}

export function loadThreads(): ConversationThread[] {
  if (typeof window === "undefined") return SEED_THREADS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_THREADS));
      return SEED_THREADS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as ConversationThread[];
    }
    return SEED_THREADS;
  } catch {
    return SEED_THREADS;
  }
}

export function saveThreads(threads: ConversationThread[]) {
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

export function sendThreadMessage(
  threadId: string,
  senderRole: ParticipantRole,
  senderName: string,
  text: string,
): ConversationThread[] {
  const trimmed = text.trim();
  if (!trimmed) return loadThreads();
  const threads = loadThreads();
  const next = threads.map((t) => {
    if (t.id !== threadId) return t;
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderRole,
      senderName,
      text: trimmed,
      timestamp: `Today · ${formatCurrentTime()}`,
    };
    return {
      ...t,
      unreadForSeeker: senderRole === "recruiter" ? t.unreadForSeeker + 1 : 0,
      unreadForRecruiter: senderRole === "seeker" ? t.unreadForRecruiter + 1 : 0,
      messages: [...t.messages, msg],
    };
  });
  saveThreads(next);
  return next;
}

export function updateThreadStatus(
  threadId: string,
  status: CandidateResponseStatus,
  recruiterName = "Recruiter",
): ConversationThread[] {
  const threads = loadThreads();
  const next = threads.map((t) => {
    if (t.id !== threadId) return t;
    const systemNote: ChatMessage = {
      id: `status-${Date.now()}`,
      senderRole: "recruiter",
      senderName: recruiterName,
      text: `Application status updated to "${status}".`,
      timestamp: `Today · ${formatCurrentTime()}`,
    };
    return {
      ...t,
      status,
      unreadForSeeker: t.unreadForSeeker + 1,
      messages: [...t.messages, systemNote],
    };
  });
  saveThreads(next);
  return next;
}

export function markThreadRead(threadId: string, viewerRole: ParticipantRole): ConversationThread[] {
  const threads = loadThreads();
  let changed = false;
  const next = threads.map((t) => {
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
  if (changed) saveThreads(next);
  return next;
}

export function getUnreadCount(viewerRole: ParticipantRole): number {
  const threads = loadThreads();
  return threads.reduce(
    (sum, t) => sum + (viewerRole === "seeker" ? t.unreadForSeeker : t.unreadForRecruiter),
    0,
  );
}

export function ensureThreadForApplicant(params: {
  candidateName: string;
  jobTitle: string;
  companyName?: string;
  recruiterName?: string;
  matchScore?: number | null;
}): ConversationThread {
  const threads = loadThreads();
  const existing = threads.find(
    (t) =>
      t.candidateName.toLowerCase() === params.candidateName.toLowerCase() &&
      t.jobTitle.toLowerCase() === params.jobTitle.toLowerCase(),
  );
  if (existing) return existing;

  const created: ConversationThread = {
    id: `thread-${Date.now()}`,
    candidateName: params.candidateName,
    recruiterName: params.recruiterName || "Hiring Team",
    companyName: params.companyName || "Skill Sync Partner",
    jobTitle: params.jobTitle,
    matchScore: params.matchScore ?? undefined,
    status: "Under Review",
    unreadForSeeker: 0,
    unreadForRecruiter: 0,
    messages: [
      {
        id: `msg-init-${Date.now()}`,
        senderRole: "recruiter",
        senderName: params.recruiterName || "Hiring Team",
        text: `Hi ${params.candidateName.split(" ")[0]}, thanks for applying to ${params.jobTitle}!`,
        timestamp: `Today · ${formatCurrentTime()}`,
      },
    ],
  };
  saveThreads([created, ...threads]);
  return created;
}
