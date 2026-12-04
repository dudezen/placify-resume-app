import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  FileText,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { extractPdfText } from "@/lib/pdf-extract";
import { generateResumeInterviewQuestions } from "@/lib/interview.functions";
import {
  QUESTION_CATEGORIES,
  SAMPLE_RESUME_QUESTIONS,
  generateFallbackResumeQuestions,
  loadPracticedIds,
  savePracticedIds,
  type QuestionCategory,
  type ResumeQuestion,
} from "@/lib/interview-prep";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/seeker/resume-questions")({
  component: ResumeQuestionsPage,
});

interface ResumeRow {
  id: string;
  file_name: string;
  is_primary: boolean;
  parsed_text: string | null;
}

const QUESTIONS_CACHE_KEY = "skillsync_generated_resume_questions_v1";

function ResumeQuestionsPage() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [questions, setQuestions] = useState<ResumeQuestion[]>(SAMPLE_RESUME_QUESTIONS);
  const [sourceLabel, setSourceLabel] = useState<string>("Sample Full-Stack Resume (Pre-loaded)");
  const [activeCategory, setActiveCategory] = useState<"All" | QuestionCategory>("All");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [practicedIds, setPracticedIds] = useState<string[]>([]);
  const [customResumeText, setCustomResumeText] = useState("");
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    setPracticedIds(loadPracticedIds());
    try {
      const cached = window.localStorage.getItem(QUESTIONS_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
          setQuestions(parsed.questions);
          if (typeof parsed.sourceLabel === "string") {
            setSourceLabel(parsed.sourceLabel);
          }
        }
      }
    } catch {
      // keep default sample questions
    }
  }, []);

  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes-for-questions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("id, file_name, is_primary, parsed_text")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as ResumeRow[];
    },
  });

  const generateFromText = async (resumeText: string, label: string) => {
    const trimmed = resumeText.trim();
    if (trimmed.length < 20) {
      toast.error("Please provide at least a short resume summary (20+ characters).");
      return;
    }

    setGenerating(true);
    try {
      const res = await generateResumeInterviewQuestions({ data: { resumeText: trimmed } });
      const mapped: ResumeQuestion[] = (
        res.questions as Array<{
          category: QuestionCategory;
          question: string;
          resume_reference: string;
          how_to_answer: string;
        }>
      ).map((q, idx) => ({
        id: `ai-${Date.now()}-${idx}`,
        category: q.category,
        question: q.question,
        resume_reference: q.resume_reference,
        how_to_answer: q.how_to_answer,
      }));
      setQuestions(mapped);
      setSourceLabel(label);
      window.localStorage.setItem(
        QUESTIONS_CACHE_KEY,
        JSON.stringify({ questions: mapped, sourceLabel: label }),
      );
      toast.success(`Generated ${mapped.length} tailored questions from ${label}`);
    } catch {
      const fallback = generateFallbackResumeQuestions(trimmed);
      setQuestions(fallback);
      setSourceLabel(`${label} (Smart Local Mode)`);
      window.localStorage.setItem(
        QUESTIONS_CACHE_KEY,
        JSON.stringify({ questions: fallback, sourceLabel: `${label} (Smart Local Mode)` }),
      );
      toast.info("Generated tailored questions using smart resume analyzer.");
    } finally {
      setGenerating(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a PDF resume.");
      return;
    }
    setGenerating(true);
    try {
      const text = await extractPdfText(file);
      if (!text || text.trim().length < 20) {
        toast.error("Could not extract enough text from this PDF. Try pasting your resume text.");
        setGenerating(false);
        return;
      }
      await generateFromText(text, file.name);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to parse PDF.");
      setGenerating(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const togglePracticed = (id: string) => {
    setPracticedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      savePracticedIds(next);
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredQuestions = useMemo(() => {
    if (activeCategory === "All") return questions;
    return questions.filter((q) => q.category === activeCategory);
  }, [questions, activeCategory]);

  const practicedCount = useMemo(
    () => questions.filter((q) => practicedIds.includes(q.id)).length,
    [questions, practicedIds],
  );
  const progressPercent = questions.length > 0 ? Math.round((practicedCount / questions.length) * 100) : 0;

  const handleCopyAll = async () => {
    const text = filteredQuestions
      .map(
        (q, i) =>
          `${i + 1}. [${q.category}] ${q.question}\n   Resume Ref: ${q.resume_reference}\n   How to Answer: ${q.how_to_answer}`,
      )
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`Copied ${filteredQuestions.length} questions to clipboard`);
    } catch {
      toast.error("Could not access clipboard");
    }
  };

  const handleResetSamples = () => {
    setQuestions(SAMPLE_RESUME_QUESTIONS);
    setSourceLabel("Sample Full-Stack Resume (Pre-loaded)");
    window.localStorage.removeItem(QUESTIONS_CACHE_KEY);
    toast.success("Restored sample resume questions");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Resume-Based Question Predictor</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Likely interview questions tied directly to your projects, skills, and experience—with STAR answer tips.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopyAll}>
            <Copy className="mr-2 h-4 w-4" />
            Copy All ({filteredQuestions.length})
          </Button>
          <Button variant="ghost" size="sm" onClick={handleResetSamples}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Sample
          </Button>
        </div>
      </div>

      {/* Resume Source & Dynamic Generator */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FileText className="h-4 w-4 text-primary" />
              <span>Active Source:</span>
              <Badge variant="secondary">{sourceLabel}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Upload a PDF resume, pick one of your saved resumes, or paste resume text to generate tailored questions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />
            <Button
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={generating}
            >
              {generating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              Upload PDF Resume
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowPasteBox((v) => !v)}
              disabled={generating}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {showPasteBox ? "Hide Paste Box" : "Paste Resume Text"}
            </Button>
          </div>
        </div>

        {resumes.filter((r) => r.parsed_text).length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
            <span className="text-xs font-medium text-muted-foreground">Your Saved Resumes:</span>
            {resumes
              .filter((r) => r.parsed_text)
              .map((r) => (
                <Button
                  key={r.id}
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  disabled={generating}
                  onClick={() => generateFromText(r.parsed_text || "", r.file_name)}
                >
                  {r.file_name}
                  {r.is_primary ? " (Primary)" : ""}
                </Button>
              ))}
          </div>
        )}

        {showPasteBox && (
          <div className="mt-4 space-y-3 border-t pt-4">
            <Textarea
              rows={5}
              value={customResumeText}
              onChange={(e) => setCustomResumeText(e.target.value)}
              placeholder="Paste your resume bullets, projects, skills, and experience here..."
            />
            <div className="flex justify-end">
              <Button
                size="sm"
                disabled={generating || customResumeText.trim().length < 20}
                onClick={() => generateFromText(customResumeText, "Pasted Resume")}
              >
                {generating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate Tailored Questions
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Progress Tracker */}
      <Card className="p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Practice Progress</span>
          <span className="text-muted-foreground tabular-nums">
            {practicedCount} of {questions.length} practiced ({progressPercent}%)
          </span>
        </div>
        <Progress value={progressPercent} className="mt-2 h-2" />
      </Card>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(["All", ...QUESTION_CATEGORIES] as const).map((cat) => {
          const count =
            cat === "All"
              ? questions.length
              : questions.filter((q) => q.category === cat).length;
          const active = activeCategory === cat;
          return (
            <Button
              key={cat}
              size="sm"
              variant={active ? "default" : "outline"}
              onClick={() => setActiveCategory(cat)}
              className="rounded-full"
            >
              {cat}
              <span className="ml-1.5 rounded-full bg-background/20 px-1.5 py-0.5 text-[11px] tabular-nums">
                {count}
              </span>
            </Button>
          );
        })}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((q, index) => {
          const isPracticed = practicedIds.includes(q.id);
          const isExpanded = !!expandedIds[q.id];
          return (
            <Card
              key={q.id}
              className={`p-5 transition-colors ${
                isPracticed ? "border-primary/40 bg-accent/15" : ""
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      Q{index + 1} · {q.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Ref: {q.resume_reference}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold leading-snug">{q.question}</h3>
                </div>

                <Button
                  size="sm"
                  variant={isPracticed ? "default" : "outline"}
                  className="shrink-0"
                  onClick={() => togglePracticed(q.id)}
                >
                  {isPracticed ? (
                    <>
                      <CheckCircle2 className="mr-1.5 h-4 w-4" />
                      Practiced
                    </>
                  ) : (
                    <>
                      <Circle className="mr-1.5 h-4 w-4" />
                      Mark as Practiced
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => toggleExpand(q.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  {isExpanded ? "Hide How to Answer & STAR Tip" : "Show How to Answer & STAR Tip"}
                  {isExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>

                {isExpanded && (
                  <div className="mt-3 rounded-lg border bg-muted/40 p-3.5 text-sm text-muted-foreground">
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                      Answer Framework
                    </div>
                    <p className="leading-relaxed">{q.how_to_answer}</p>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
