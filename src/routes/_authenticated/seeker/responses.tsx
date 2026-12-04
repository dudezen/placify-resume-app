import { createFileRoute } from "@tanstack/react-router";
import { ResponsesPanel } from "@/components/placify/ResponsesPanel";

export const Route = createFileRoute("/_authenticated/seeker/responses")({
  component: SeekerResponsesPage,
});

function SeekerResponsesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Recruiter Responses</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your application status updates and reply directly to recruiters.
        </p>
      </div>
      <ResponsesPanel role="seeker" />
    </div>
  );
}
