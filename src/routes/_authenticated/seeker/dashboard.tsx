import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RESPONSES_UPDATED_EVENT, getUnreadCount } from "@/lib/responses-store";
import { Sparkles, Briefcase, FileText, Compass, MessageSquareQuote, BookOpen, Mic, GraduationCap, MessageSquare, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/seeker/dashboard")({
  component: SeekerDashboard,
});

function SeekerDashboard() {
  const { profile, user } = useAuth();
  const [unreadResponses, setUnreadResponses] = useState(0);

  useEffect(() => {
    setUnreadResponses(getUnreadCount("seeker"));
    const sync = () => setUnreadResponses(getUnreadCount("seeker"));
    window.addEventListener(RESPONSES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RESPONSES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const { data: stats } = useQuery({
    queryKey: ["seeker-stats", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [r, a] = await Promise.all([
        supabase.from("resumes").select("id", { count: "exact", head: true }),
        supabase.from("applications").select("id", { count: "exact", head: true }),
      ]);
      return { resumes: r.count ?? 0, applications: a.count ?? 0 };
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {profile?.full_name?.split(" ")[0] || "there"} 👋
        </h1>
        <p className="mt-2 text-muted-foreground">
          Your AI-powered career copilot. Analyze your resume against any role and get a tailored
          roadmap.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={<FileText className="h-5 w-5" />}
          label="Resumes uploaded"
          value={String(stats?.resumes ?? 0)}
        />
        <StatCard
          icon={<Briefcase className="h-5 w-5" />}
          label="Applications"
          value={String(stats?.applications ?? 0)}
        />
        <StatCard
          icon={<Compass className="h-5 w-5" />}
          label="Roadmaps generated"
          value={String(stats?.applications ?? 0)}
        />
      </div>

      <Card className="flex flex-col items-start gap-4 overflow-hidden bg-[image:var(--gradient-soft)] p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)] text-primary-foreground">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Run a resume × JD analysis</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Get ATS score, recruiter view, gap analysis, and your personalized roadmap.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="lg" variant="outline">
            <Link to="/seeker/jobs">Browse jobs</Link>
          </Button>
          <Button asChild size="lg">
            <Link to="/seeker/analyzer">Open Analyzer</Link>
          </Button>
        </div>
      </Card>

      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Interview Readiness</h2>
          <p className="text-sm text-muted-foreground">
            Prepare for technical and behavioral rounds with resume-grounded questions, quick revision notes, and AI mock interviews.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <InterviewCard
            icon={<MessageSquareQuote className="h-5 w-5" />}
            title="Resume Questions"
            desc="Generate likely interview questions tied directly to your projects, skills, and experience."
            to="/seeker/resume-questions"
          />
          <InterviewCard
            icon={<BookOpen className="h-5 w-5" />}
            title="Core Notes & FAQs"
            desc="Revise bite-sized 1–3 line answers across DSA, OOPs, DBMS, OS, CN, System Design & HR."
            to="/seeker/core-notes"
          />
          <InterviewCard
            icon={<Mic className="h-5 w-5" />}
            title="AI Mock Interview"
            desc="Run a 5-question interactive session with instant AI scorecard feedback and sample answers."
            to="/seeker/mock-interview"
          />
          <InterviewCard
            icon={<GraduationCap className="h-5 w-5" />}
            title="Aptitude Assessment"
            desc="Practice timed campus placement tests across Quant, Logical, Verbal & Data Interpretation."
            to="/seeker/aptitude"
          />
        </div>
      </div>

      <Card className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">Recruiter Responses</h2>
              {unreadResponses > 0 && (
                <Badge className="text-xs">{unreadResponses} unread</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              View application status updates and reply directly to recruiters.
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link to="/seeker/responses">
            Open Responses
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </Card>
    </div>
  );
}

function InterviewCard({
  icon,
  title,
  desc,
  to,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  to: string;
}) {
  return (
    <Card className="flex flex-col justify-between p-6 transition-all hover:border-primary/40 hover:shadow-md">
      <div>
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
          {icon}
        </div>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="mt-4">
        <Button asChild variant="outline" size="sm" className="w-full justify-between">
          <Link to={to}>
            Open {title}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </Card>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className="text-primary">{icon}</div>
      </div>
      <div className="mt-2 text-3xl font-bold tabular-nums">{value}</div>
    </Card>
  );
}
