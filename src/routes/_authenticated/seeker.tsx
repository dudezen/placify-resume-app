import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { DashboardShell, type NavItem } from "@/components/app/DashboardShell";
import { RESPONSES_UPDATED_EVENT, getUnreadCount } from "@/lib/responses-store";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Compass,
  User,
  Sparkles,
  MessageSquareQuote,
  BookOpen,
  Mic,
  GraduationCap,
  MessageSquare,
} from "lucide-react";

const baseItems: NavItem[] = [
  { title: "Dashboard", url: "/seeker/dashboard", icon: LayoutDashboard },
  { title: "Analyzer", url: "/seeker/analyzer", icon: Sparkles },
  { title: "Resume Questions", url: "/seeker/resume-questions", icon: MessageSquareQuote },
  { title: "Core Notes & FAQs", url: "/seeker/core-notes", icon: BookOpen },
  { title: "AI Mock Interview", url: "/seeker/mock-interview", icon: Mic },
  { title: "Aptitude Assessment", url: "/seeker/aptitude", icon: GraduationCap },
  { title: "Responses", url: "/seeker/responses", icon: MessageSquare },
  { title: "My Resumes", url: "/seeker/resumes", icon: FileText },
  { title: "Browse Jobs", url: "/seeker/jobs", icon: Briefcase },
  { title: "Career Roadmaps", url: "/seeker/roadmaps", icon: Compass },
  { title: "Profile", url: "/seeker/profile", icon: User },
];

export const Route = createFileRoute("/_authenticated/seeker")({
  component: SeekerLayout,
});

function SeekerLayout() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    setUnreadCount(getUnreadCount("seeker", user.id));
    const sync = () => setUnreadCount(getUnreadCount("seeker", user.id));
    window.addEventListener(RESPONSES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RESPONSES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [user?.id]);

  useEffect(() => {
    if (!loading && profile && profile.role !== "seeker") {
      navigate({ to: "/recruiter/dashboard", replace: true });
    }
  }, [loading, profile, navigate]);

  if (!profile) return null;

  const items = baseItems.map((item) =>
    item.url === "/seeker/responses" ? { ...item, badge: unreadCount } : item,
  );

  return (
    <DashboardShell items={items} groupLabel="Job Seeker">
      <Outlet />
    </DashboardShell>
  );
}
