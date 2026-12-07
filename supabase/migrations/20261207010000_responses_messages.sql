-- Two-way Recruiter <-> Job Seeker Responses / Messages table
CREATE TABLE IF NOT EXISTS public.responses_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  thread_id TEXT NOT NULL,
  application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  recruiter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seeker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  candidate_name TEXT NOT NULL DEFAULT 'Candidate',
  recruiter_name TEXT NOT NULL DEFAULT 'Recruiter',
  company_name TEXT NOT NULL DEFAULT '',
  job_title TEXT NOT NULL DEFAULT '',
  match_score INTEGER,
  status TEXT NOT NULL DEFAULT 'Under Review',
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('recruiter', 'seeker')),
  sender_name TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  read_by_recruiter BOOLEAN NOT NULL DEFAULT false,
  read_by_seeker BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_responses_messages_recruiter ON public.responses_messages(recruiter_id, created_at);
CREATE INDEX IF NOT EXISTS idx_responses_messages_seeker ON public.responses_messages(seeker_id, created_at);
CREATE INDEX IF NOT EXISTS idx_responses_messages_thread ON public.responses_messages(thread_id, created_at);

GRANT SELECT, INSERT, UPDATE ON public.responses_messages TO authenticated;
GRANT ALL ON public.responses_messages TO service_role;

ALTER TABLE public.responses_messages ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'responses_messages' AND policyname = 'Participants read own response messages'
  ) THEN
    CREATE POLICY "Participants read own response messages"
      ON public.responses_messages FOR SELECT TO authenticated
      USING (auth.uid() = recruiter_id OR auth.uid() = seeker_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'responses_messages' AND policyname = 'Participants insert own response messages'
  ) THEN
    CREATE POLICY "Participants insert own response messages"
      ON public.responses_messages FOR INSERT TO authenticated
      WITH CHECK (
        auth.uid() = sender_id
        AND (auth.uid() = recruiter_id OR auth.uid() = seeker_id)
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'responses_messages' AND policyname = 'Participants update read status on own messages'
  ) THEN
    CREATE POLICY "Participants update read status on own messages"
      ON public.responses_messages FOR UPDATE TO authenticated
      USING (auth.uid() = recruiter_id OR auth.uid() = seeker_id)
      WITH CHECK (auth.uid() = recruiter_id OR auth.uid() = seeker_id);
  END IF;
END $$;
