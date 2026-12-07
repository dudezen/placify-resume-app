import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RESPONSES_UPDATED_EVENT, getUnreadCount } from "@/lib/responses-store";
import type { Analysis } from "@/lib/analyze.functions";
import { Sparkles, Briefcase, FileText, Compass, MessageSquareQuote, BookOpen, Mic, GraduationCap, MessageSquare, ArrowRight, Calendar } from "lucide-react";

interface DashboardApplicationRow {
  id: string;
  job_id: string;
  status: string;
  match_score: number | null;
  created_at: string;
  analysis: Analysis | null;
  jobs: { id: string; title: string; company: string } | null;
}

export const Route = createFileRoute("/_authenticated/seeker/dashboard")({
  component: SeekerDashboard,
});

function SeekerDashboard() {
  const { profile, user } = useAuth();
  const [unreadResponses, setUnreadResponses] = useState(0);

  useEffect(() => {
    if (!user) {
      setUnreadResponses(0);
      return;
    }
    setUnreadResponses(getUnreadCount("seeker", user.id));
    const sync = () => setUnreadResponses(getUnreadCount("seeker", user.id));
    window.addEventListener(RESPONSES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RESPONSES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [user?.id]);

  const { data: stats } = useQuery({
    queryKey: ["seeker-stats", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [r, a] = await Promise.all([
        supabase.from("resumes").select("id", { count: "exact", head: true }),
        supabase
          .from("applications")
          .select("id, job_id, status, match_score, created_at, analysis, jobs(id, title, company)")
          .eq("seeker_id", user!.id)
          .order("created_at", { ascending: false }),
      ]);
      const apps = (a.data ?? []) as unknown as DashboardApplicationRow[];
      return {
        resumes: r.count ?? 0,
        applications: apps.length,
        appliedList: apps,
      };
    },
  });

  const appliedList = stats?.appliedList ?? [];
  const latestRoadmapApp = appliedList.find(
    (app) => Array.isArray(app.analysis?.career_roadmap) && app.analysis.career_roadmap.length > 0,
  );
  const latestRoadmapSteps = latestRoadmapApp?.analysis?.career_roadmap ?? [];
  const latestMilestone =
    latestRoadmapSteps.length > 0 ? latestRoadmapSteps[latestRoadmapSteps.length - 1] : null;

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

      {/* Applied Jobs & Latest Roadmap Milestone */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col justify-between p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold">Applied Jobs</h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/seeker/jobs">Browse Jobs</Link>
              </Button>
            </div>

            {appliedList.length === 0 ? (
              <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                You haven&apos;t applied to any jobs yet. Browse open roles to run a match and apply.
              </p>
            ) : (
              <div className="divide-y">
                {appliedList.slice(0, 5).map((app) => (
                  <Link
                    key={app.id}
                    to="/seeker/jobs/$jobId"
                    params={{ jobId: app.job_id }}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-accent/20"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {app.jobs?.title || "Untitled Role"}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>{app.jobs?.company || "Company"}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(app.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {app.match_score != null && (
                        <Badge variant="secondary" className="text-xs tabular-nums">
                          {app.match_score}%
                        </Badge>
                      )}
                      <Badge variant="outline" className="capitalize text-xs">
                        {app.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold">Latest Roadmap Milestone</h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/seeker/roadmaps">View all</Link>
              </Button>
            </div>

            {latestMilestone && latestRoadmapApp ? (
              <div className="space-y-3 rounded-xl border bg-accent/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {latestRoadmapApp.jobs?.title || "Target Role"}
                    {latestRoadmapApp.jobs?.company ? ` · ${latestRoadmapApp.jobs.company}` : ""}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="capitalize text-xs">
                      {latestMilestone.priority}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {latestMilestone.time_to_ready}
                    </Badge>
                  </div>
                </div>
                <div className="text-base font-semibold">{latestMilestone.skill}</div>
                <p className="text-sm text-muted-foreground">{latestMilestone.why_it_matters}</p>
                {latestMilestone.phases?.length > 0 && (
                  <div className="rounded-lg border bg-background/70 p-2.5 text-xs">
                    <span className="font-semibold">
                      Latest Phase ({latestMilestone.phases[latestMilestone.phases.length - 1].name}):{" "}
                    </span>
                    <span className="text-muted-foreground">
                      {latestMilestone.phases[latestMilestone.phases.length - 1].description}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                No career roadmap milestones yet. Match a resume to a job to generate your roadmap.
              </p>
            )}
          </div>
        </Card>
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
