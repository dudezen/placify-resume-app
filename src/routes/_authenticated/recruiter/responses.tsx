import { createFileRoute } from "@tanstack/react-router";
import { ResponsesPanel } from "@/components/placify/ResponsesPanel";

export const Route = createFileRoute("/_authenticated/recruiter/responses")({
  validateSearch: (s: Record<string, unknown>) => ({
    thread: typeof s.thread === "string" ? s.thread : undefined,
  }),
  component: RecruiterResponsesPage,
});

function RecruiterResponsesPage() {
  const { thread } = Route.useSearch();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Candidate Responses</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update candidate statuses, send 1-click quick replies, and chat directly with applicants.
        </p>
      </div>
      <ResponsesPanel role="recruiter" initialThreadId={thread} />
    </div>
  );
}
