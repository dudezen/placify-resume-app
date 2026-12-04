import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import {
  ACCEPTED_RESUME_INPUT,
  MAX_RESUME_SIZE_BYTES,
  extractQuickSkills,
  extractResumeText,
  getFileExtensionBadge,
  isSupportedResumeFile,
} from "@/lib/document-extract";
import {
  generateMockInterviewQuestions,
  scoreMockInterviewAnswer,
} from "@/lib/interview.functions";
import {
  evaluateFallbackMockAnswer,
  generateFallbackMockQuestions,
  loadMockHistory,
  saveMockHistoryEntry,
  type MockDifficulty,
  type MockHistoryEntry,
  type MockMode,
  type MockScorecard,
} from "@/lib/interview-prep";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/seeker/mock-interview")({
  component: MockInterviewPage,
});

interface ResumeRow {
  id: string;
  file_name: string;
  is_primary: boolean;
  parsed_text: string | null;
}

interface AnsweredQuestion {
  question: string;
  answer: string;
  scorecard: MockScorecard;
}

const MODES: { value: MockMode; label: string; desc: string }[] = [
  {
    value: "Resume-Based",
    label: "Resume-Based",
    desc: "Tailored to your projects, skills, and past experience.",
  },
  {
    value: "Job Description (JD)-Based",
    label: "Job Description (JD)-Based",
    desc: "Focused on the target role's requirements and responsibilities.",
  },
  {
    value: "Combined",
    label: "Combined (Resume + JD)",
    desc: "Tests how your background maps to the target role.",
  },
];

const DIFFICULTIES: MockDifficulty[] = ["Entry / Fresher", "Mid-Level", "Senior"];

const SAMPLE_RESUME = `Full-Stack Software Engineer with experience building React, TypeScript, Node.js, and PostgreSQL web applications. Built an AI resume analyzer with PDF parsing, REST APIs, and role-based authentication. Improved page load performance by 35% through query optimization and code splitting.`;

const SAMPLE_JD = `We are hiring a Software Engineer to build scalable web applications using React, TypeScript, and PostgreSQL. You will design clean REST APIs, optimize database queries, write automated tests, and collaborate with product and design teams in an agile environment.`;

function MockInterviewPage() {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Setup state
  const [stage, setStage] = useState<"setup" | "session" | "summary">("setup");
  const [mode, setMode] = useState<MockMode>("Resume-Based");
  const [difficulty, setDifficulty] = useState<MockDifficulty>("Mid-Level");
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: number;
    skills: string[];
  } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [extractingFile, setExtractingFile] = useState(false);
  const [pasteResumeMode, setPasteResumeMode] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState(SAMPLE_JD);
  const [timerEnabled, setTimerEnabled] = useState(true);

  // Session state
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [currentScorecard, setCurrentScorecard] = useState<MockScorecard | null>(null);
  const [results, setResults] = useState<AnsweredQuestion[]>([]);
  const [starting, setStarting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [history, setHistory] = useState<MockHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(loadMockHistory());
  }, []);

  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes-for-mock", user?.id],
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

  // Pre-fill with primary resume if available and no file uploaded yet
  useEffect(() => {
    const primary = resumes.find((r) => r.is_primary && r.parsed_text) || resumes.find((r) => r.parsed_text);
    if (primary?.parsed_text && !resumeText && !uploadedFile) {
      setResumeText(primary.parsed_text);
      setUploadedFile({
        name: primary.file_name,
        size: primary.parsed_text.length,
        skills: extractQuickSkills(primary.parsed_text),
      });
    }
  }, [resumes, resumeText, uploadedFile]);

  const handleResumeFileUpload = async (file: File | null) => {
    if (!file) return;
    if (!isSupportedResumeFile(file)) {
      toast.error("Please upload a PDF, DOC, DOCX, or TXT resume file.");
      return;
    }
    if (file.size > MAX_RESUME_SIZE_BYTES) {
      toast.error("File too large (max 10MB).");
      return;
    }
    setExtractingFile(true);
    try {
      const text = await extractResumeText(file);
      setResumeText(text);
      setUploadedFile({
        name: file.name,
        size: file.size,
        skills: extractQuickSkills(text),
      });
      setPasteResumeMode(false);
      toast.success(`Parsed ${file.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not parse document.");
    } finally {
      setExtractingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveUploadedFile = () => {
    setUploadedFile(null);
    setResumeText("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Question timer
  useEffect(() => {
    if (stage !== "session" || !timerEnabled || currentScorecard !== null) return;
    const interval = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stage, timerEnabled, currentScorecard]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleStartSession = async () => {
    const needsResume = mode === "Resume-Based" || mode === "Combined";
    const needsJd = mode === "Job Description (JD)-Based" || mode === "Combined";

    if (needsResume && resumeText.trim().length < 20) {
      toast.error("Please provide your resume text (20+ characters) for this mode.");
      return;
    }
    if (needsJd && jobDescription.trim().length < 20) {
      toast.error("Please provide a job description (20+ characters) for this mode.");
      return;
    }

    setStarting(true);
    try {
      const res = await generateMockInterviewQuestions({
        data: {
          mode,
          difficulty,
          resumeText: needsResume ? resumeText.trim() : undefined,
          jobDescription: needsJd ? jobDescription.trim() : undefined,
        },
      });
      setQuestions(res.questions);
      setCurrentIndex(0);
      setAnswerText("");
      setCurrentScorecard(null);
      setResults([]);
      setSecondsElapsed(0);
      setStage("session");
    } catch {
      const fallbackQuestions = generateFallbackMockQuestions(
        mode,
        difficulty,
        needsResume ? resumeText : undefined,
        needsJd ? jobDescription : undefined,
      );
      setQuestions(fallbackQuestions);
      setCurrentIndex(0);
      setAnswerText("");
      setCurrentScorecard(null);
      setResults([]);
      setSecondsElapsed(0);
      setStage("session");
      toast.info("Started mock interview using smart question generator.");
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async () => {
    const trimmed = answerText.trim();
    if (trimmed.length < 5) {
      toast.error("Please write at least a brief answer before submitting.");
      return;
    }

    const question = questions[currentIndex];
    setEvaluating(true);
    let scorecard: MockScorecard;

    try {
      const res = await scoreMockInterviewAnswer({
        data: {
          question,
          answer: trimmed,
          difficulty,
          resumeText: mode !== "Job Description (JD)-Based" ? resumeText.trim() : undefined,
          jobDescription: mode !== "Resume-Based" ? jobDescription.trim() : undefined,
        },
      });
      scorecard = res;
    } catch {
      scorecard = evaluateFallbackMockAnswer(question, trimmed, difficulty);
    } finally {
      setEvaluating(false);
    }

    setCurrentScorecard(scorecard);
    setResults((prev) => [...prev, { question, answer: trimmed, scorecard }]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setAnswerText("");
      setCurrentScorecard(null);
      setSecondsElapsed(0);
    } else {
      const avg =
        results.length > 0
          ? Number(
              (
                results.reduce((acc, r) => acc + r.scorecard.score, 0) / results.length
              ).toFixed(1),
            )
          : 0;
      const entry: MockHistoryEntry = {
        id: `mock-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        mode,
        difficulty,
        averageScore: avg,
      };
      saveMockHistoryEntry(entry);
      setHistory(loadMockHistory());
      setStage("summary");
    }
  };

  const averageScore =
    results.length > 0
      ? (results.reduce((sum, r) => sum + r.scorecard.score, 0) / results.length).toFixed(1)
      : "0.0";

  if (stage === "setup") {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Mock Interview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Practice a 5-question interactive interview tailored to your resume or target JD, with instant AI scorecard feedback.
          </p>
        </div>

        <Card className="space-y-6 p-6">
          {/* Mode */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">1. Select Interview Mode</Label>
            <div className="grid gap-3 md:grid-cols-3">
              {MODES.map((m) => {
                const active = mode === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMode(m.value)}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      active
                        ? "border-primary bg-accent/40 ring-1 ring-primary"
                        : "hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <div className="text-sm font-semibold">{m.label}</div>
                    <p className="mt-1 text-xs text-muted-foreground">{m.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">2. Select Difficulty Level</Label>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <Button
                  key={d}
                  type="button"
                  size="sm"
                  variant={difficulty === d ? "default" : "outline"}
                  onClick={() => setDifficulty(d)}
                  className="rounded-full"
                >
                  {d}
                </Button>
              ))}
            </div>
          </div>

          {/* Context Inputs */}
          {(mode === "Resume-Based" || mode === "Combined") && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Upload Resume (PDF, DOC, DOCX, TXT)</Label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {resumes
                    .filter((r) => r.parsed_text)
                    .map((r) => (
                      <Button
                        key={r.id}
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => {
                          const text = r.parsed_text || "";
                          setResumeText(text);
                          setUploadedFile({
                            name: r.file_name,
                            size: text.length,
                            skills: extractQuickSkills(text),
                          });
                          setPasteResumeMode(false);
                        }}
                      >
                        Use {r.file_name}
                      </Button>
                    ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 text-xs"
                    onClick={() => setPasteResumeMode((v) => !v)}
                  >
                    {pasteResumeMode ? "Upload file instead" : "Or paste text"}
                  </Button>
                </div>
              </div>

              {pasteResumeMode ? (
                <div className="space-y-2">
                  <Textarea
                    id="mock-resume"
                    rows={4}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your resume summary, projects, skills, and experience..."
                  />
                  {!resumeText && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => setResumeText(SAMPLE_RESUME)}
                    >
                      Load Sample Resume Text
                    </Button>
                  )}
                </div>
              ) : uploadedFile ? (
                <div className="rounded-xl border border-primary/30 bg-accent/20 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-background p-2 text-primary shadow-xs">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">{uploadedFile.name}</span>
                          <Badge variant="secondary" className="text-[11px]">
                            {getFileExtensionBadge(uploadedFile.name)}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {(uploadedFile.size / 1024).toFixed(1)} KB · {resumeText.length.toLocaleString()} chars extracted
                        </div>
                        {uploadedFile.skills.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1 pt-1">
                            <span className="text-[11px] font-medium text-muted-foreground">
                              Detected skills:
                            </span>
                            {uploadedFile.skills.map((skill) => (
                              <Badge key={skill} variant="outline" className="text-[11px]">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={ACCEPTED_RESUME_INPUT}
                        className="hidden"
                        onChange={(e) => handleResumeFileUpload(e.target.files?.[0] ?? null)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={extractingFile}
                      >
                        Replace File
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleRemoveUploadedFile}
                      >
                        <X className="mr-1 h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleResumeFileUpload(e.dataTransfer.files?.[0] ?? null);
                  }}
                  onClick={() => !extractingFile && fileInputRef.current?.click()}
                  className={`group cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                    dragOver
                      ? "border-primary bg-accent/40"
                      : "border-border hover:border-primary/60 hover:bg-accent/20"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_RESUME_INPUT}
                    className="hidden"
                    onChange={(e) => handleResumeFileUpload(e.target.files?.[0] ?? null)}
                  />
                  {extractingFile ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <div className="text-sm font-medium">Parsing resume document…</div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="rounded-full bg-accent p-2.5 transition-transform group-hover:scale-110">
                        <Upload className="h-5 w-5 text-primary" />
                      </div>
                      <div className="text-sm font-medium">
                        Drop your PDF, DOC, or DOCX resume here or click to upload
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Max 10MB · Questions will be tailored to your uploaded resume
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {(mode === "Job Description (JD)-Based" || mode === "Combined") && (
            <div className="space-y-2">
              <Label htmlFor="mock-jd">Target Job Description (JD)</Label>
              <Textarea
                id="mock-jd"
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description you are preparing for..."
              />
            </div>
          )}

          {/* Timer Toggle */}
          <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-3.5">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-primary" />
              <div>
                <div className="text-sm font-medium">Question Timer</div>
                <div className="text-xs text-muted-foreground">
                  Track how long you spend answering each question
                </div>
              </div>
            </div>
            <Switch checked={timerEnabled} onCheckedChange={setTimerEnabled} />
          </div>

          <Button size="lg" className="w-full" onClick={handleStartSession} disabled={starting}>
            {starting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Preparing 5 Interview Questions...
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Start 5-Question Mock Interview
              </>
            )}
          </Button>
        </Card>

        {history.length > 0 && (
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Recent Practice Sessions</h2>
            <div className="mt-3 divide-y text-sm">
              {history.slice(0, 5).map((h) => (
                <div key={h.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{h.mode}</Badge>
                    <span className="text-xs text-muted-foreground">{h.difficulty}</span>
                    <span className="text-xs text-muted-foreground">· {h.date}</span>
                  </div>
                  <span className="font-semibold text-primary tabular-nums">
                    {h.averageScore}/10
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    );
  }

  if (stage === "summary") {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className="bg-[image:var(--gradient-soft)] p-6 text-center">
          <Award className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-3 text-2xl font-bold tracking-tight">Mock Interview Complete!</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode} · {difficulty}
          </p>
          <div className="mt-4 text-4xl font-bold text-primary tabular-nums">
            {averageScore} <span className="text-lg font-normal text-muted-foreground">/ 10</span>
          </div>
          <div className="mt-5 flex justify-center gap-3">
            <Button onClick={() => setStage("setup")}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Start Another Session
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          {results.map((item, idx) => (
            <Card key={idx} className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Badge variant="outline" className="mb-1.5">
                    Question {idx + 1}
                  </Badge>
                  <h3 className="font-semibold">{item.question}</h3>
                </div>
                <Badge className="shrink-0 text-sm tabular-nums">
                  {item.scorecard.score}/10
                </Badge>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 text-sm">
                <span className="font-medium">Your Answer: </span>
                <span className="text-muted-foreground">{item.answer}</span>
              </div>
              <ScorecardDetails scorecard={item.scorecard} />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const progress = Math.round(((currentIndex + (currentScorecard ? 1 : 0)) / questions.length) * 100);
  const currentQuestion = questions[currentIndex] || "";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header + Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{mode}</Badge>
            <Badge variant="outline">{difficulty}</Badge>
          </div>
          <div className="flex items-center gap-3">
            {timerEnabled && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {formatTime(secondsElapsed)}
              </span>
            )}
            <span className="font-medium tabular-nums">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Active Question Card */}
      <Card className="space-y-4 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
            <Mic className="h-4 w-4" />
          </div>
          <h2 className="text-lg font-semibold leading-snug">{currentQuestion}</h2>
        </div>

        <Textarea
          rows={6}
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          disabled={currentScorecard !== null || evaluating}
          placeholder="Type your structured answer here (use STAR method for behavioral questions, or Problem -> Trade-offs -> Solution for technical)..."
        />

        {currentScorecard === null ? (
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={() => setStage("setup")}>
              Exit Session
            </Button>
            <Button onClick={handleSubmitAnswer} disabled={evaluating}>
              {evaluating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Evaluating Answer...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Submit &amp; Get AI Scorecard
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">AI Scorecard</span>
                {currentScorecard.usedFallback && (
                  <Badge variant="outline" className="text-xs">
                    Smart Rubric
                  </Badge>
                )}
              </div>
              <div className="text-2xl font-bold text-primary tabular-nums">
                {currentScorecard.score} / 10
              </div>
            </div>

            <ScorecardDetails scorecard={currentScorecard} />

            <div className="flex justify-end">
              <Button onClick={handleNext}>
                {currentIndex + 1 < questions.length ? (
                  <>
                    Next Question
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                ) : (
                  <>
                    View Final Summary
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function ScorecardDetails({ scorecard }: { scorecard: MockScorecard }) {
  return (
    <div className="space-y-3 text-sm">
      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5">
        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          What Went Well
        </div>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          {scorecard.what_went_well.map((point, i) => (
            <li key={i}>{point}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5">
        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4" />
          Missing Key Points
        </div>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          {scorecard.missing_key_points.map((point, i) => (
            <li key={i}>{point}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border bg-muted/40 p-3.5">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-foreground">
          Polished Sample Answer
        </div>
        <p className="leading-relaxed text-muted-foreground">{scorecard.sample_answer}</p>
      </div>
    </div>
  );
}
