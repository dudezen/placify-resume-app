import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GraduationCap,
  Play,
  RotateCcw,
  Target,
  XCircle,
} from "lucide-react";
import {
  APTITUDE_CATEGORIES,
  APTITUDE_QUESTION_BANK,
  buildAptitudeQuiz,
  loadAptitudeHistory,
  saveAptitudeAttempt,
  type AptitudeAttemptSummary,
  type AptitudeCategory,
  type AptitudeModeOption,
  type AptitudeQuestion,
} from "@/lib/aptitude-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/seeker/aptitude")({
  component: AptitudeAssessmentPage,
});

const MODE_OPTIONS: {
  value: AptitudeModeOption;
  label: string;
  desc: string;
}[] = [
  {
    value: "Full Mock Placement Test",
    label: "Full Mock Placement Test",
    desc: "16 mixed questions across Quant, Logical, Verbal & Data Interpretation.",
  },
  {
    value: "Quantitative Aptitude",
    label: "Quantitative Aptitude",
    desc: "Percentages, probability, time & work, speed, ratios, and profit & loss.",
  },
  {
    value: "Logical Reasoning",
    label: "Logical Reasoning",
    desc: "Seating arrangement, blood relations, syllogisms, series & coding.",
  },
  {
    value: "Verbal Ability",
    label: "Verbal Ability",
    desc: "Grammar, error spotting, para-jumbles, vocabulary & comprehension.",
  },
  {
    value: "Data Interpretation",
    label: "Data Interpretation",
    desc: "Tables, pie charts, bar/line graphs, funnels & weighted averages.",
  },
];

function AptitudeAssessmentPage() {
  const [stage, setStage] = useState<"setup" | "quiz" | "results">("setup");
  const [selectedMode, setSelectedMode] = useState<AptitudeModeOption>("Full Mock Placement Test");
  const [timedMode, setTimedMode] = useState(true);

  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSecondsAllocated, setTotalSecondsAllocated] = useState(0);
  const [history, setHistory] = useState<AptitudeAttemptSummary[]>([]);

  useEffect(() => {
    setHistory(loadAptitudeHistory());
  }, []);

  const handleSubmitTest = (currentQuestions: AptitudeQuestion[], currentAnswers: Record<string, number>) => {
    const correctCount = currentQuestions.reduce(
      (sum, q) => sum + (currentAnswers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    const total = currentQuestions.length || 1;
    const accuracy = Math.round((correctCount / total) * 100);
    const timeTaken = timedMode ? Math.max(0, totalSecondsAllocated - secondsLeft) : null;
    saveAptitudeAttempt({
      id: `apt-${Date.now()}`,
      date: new Date().toLocaleDateString(),
      mode: selectedMode,
      score: correctCount,
      total,
      accuracy,
      timed: timedMode,
      timeTaken,
      questions: currentQuestions,
      answers: currentAnswers,
    });
    setHistory(loadAptitudeHistory());
    setStage("results");
  };

  const reviewPastAttempt = (attempt: AptitudeAttemptSummary) => {
    if (!attempt.questions?.length) return;
    setSelectedMode(attempt.mode);
    setTimedMode(attempt.timed);
    setQuestions(attempt.questions);
    setAnswers(attempt.answers ?? {});
    setTotalSecondsAllocated(attempt.timeTaken ?? 0);
    setSecondsLeft(0);
    setStage("results");
  };

  useEffect(() => {
    if (stage !== "quiz" || !timedMode) return;
    if (secondsLeft <= 0) {
      handleSubmitTest(questions, answers);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, timedMode, secondsLeft, questions, answers]);

  const startTest = (mode: AptitudeModeOption = selectedMode) => {
    const quizQuestions = buildAptitudeQuiz(mode);
    const allocated = quizQuestions.length * 60; // 1 min per question
    setSelectedMode(mode);
    setQuestions(quizQuestions);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setTotalSecondsAllocated(allocated);
    setSecondsLeft(allocated);
    setStage("quiz");
  };

  const formatTimer = (secs: number) => {
    const safe = Math.max(0, secs);
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const resultsStats = useMemo(() => {
    if (stage !== "results") return null;
    const total = questions.length;
    let correct = 0;
    const byCategory: Record<string, { correct: number; total: number }> = {};

    for (const q of questions) {
      if (!byCategory[q.category]) {
        byCategory[q.category] = { correct: 0, total: 0 };
      }
      byCategory[q.category].total += 1;
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
        byCategory[q.category].correct += 1;
      }
    }
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const timeTaken = timedMode ? Math.max(0, totalSecondsAllocated - secondsLeft) : null;
    return { total, correct, accuracy, byCategory, timeTaken };
  }, [stage, questions, answers, timedMode, totalSecondsAllocated, secondsLeft]);

  if (stage === "setup") {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Aptitude Practice &amp; Tests</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Campus placement &amp; fresher hiring prep across Quant, Logical Reasoning, Verbal Ability, and Data Interpretation.
            </p>
          </div>
          <Badge variant="secondary" className="w-fit gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-primary" />
            {APTITUDE_QUESTION_BANK.length} Company-Style Questions
          </Badge>
        </div>

        <Card className="space-y-6 p-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">1. Choose Assessment Section or Full Mock</h2>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {MODE_OPTIONS.map((opt) => {
                const active = selectedMode === opt.value;
                const count =
                  opt.value === "Full Mock Placement Test"
                    ? 16
                    : APTITUDE_QUESTION_BANK.filter((q) => q.category === opt.value).length;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSelectedMode(opt.value)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      active
                        ? "border-primary bg-accent/40 ring-1 ring-primary"
                        : "hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{opt.label}</span>
                        <Badge variant="outline" className="text-[11px] tabular-nums">
                          {count} Qs
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <div className="text-sm font-medium">
                  {timedMode ? "Timed Exam Mode (1 min / question)" : "Untimed Practice Mode"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {timedMode
                    ? "Simulates real placement test pressure with auto-submit on timeout."
                    : "Take your time—no countdown timer."}
                </div>
              </div>
            </div>
            <Switch checked={timedMode} onCheckedChange={setTimedMode} />
          </div>

          <Button size="lg" className="w-full" onClick={() => startTest(selectedMode)}>
            <Play className="mr-2 h-4 w-4" />
            Start {selectedMode}
          </Button>
        </Card>

        {history.length > 0 && (
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Recent Test Attempts (Click to Review Solutions)</h2>
            <div className="mt-3 divide-y text-sm">
              {history.slice(0, 5).map((item) => {
                const canReview = Boolean(item.questions?.length);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!canReview}
                    onClick={() => reviewPastAttempt(item)}
                    className={`flex w-full flex-wrap items-center justify-between gap-2 rounded-md px-2 py-2.5 text-left transition-colors ${
                      canReview
                        ? "cursor-pointer hover:bg-accent/30"
                        : "cursor-default opacity-75"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{item.mode}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {item.timed ? "Timed" : "Practice"} · {item.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-medium tabular-nums">
                      <span>
                        {item.score}/{item.total}
                      </span>
                      <Badge variant={item.accuracy >= 70 ? "default" : "secondary"}>
                        {item.accuracy}%
                      </Badge>
                      {canReview && (
                        <span className="text-xs font-medium text-primary underline">
                          Review Solutions
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    );
  }

  if (stage === "results" && resultsStats) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <Card className="bg-[image:var(--gradient-soft)] p-6 text-center">
          <Award className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-3 text-2xl font-bold tracking-tight">Assessment Results &amp; Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {selectedMode} · {timedMode ? "Timed Mode" : "Practice Mode"}
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-card p-4">
              <div className="text-xs text-muted-foreground">Overall Score</div>
              <div className="mt-1 text-3xl font-bold text-primary tabular-nums">
                {resultsStats.correct} / {resultsStats.total}
              </div>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <div className="text-xs text-muted-foreground">Accuracy</div>
              <div className="mt-1 text-3xl font-bold tabular-nums">{resultsStats.accuracy}%</div>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <div className="text-xs text-muted-foreground">Time Taken</div>
              <div className="mt-1 text-3xl font-bold tabular-nums">
                {resultsStats.timeTaken !== null ? formatTimer(resultsStats.timeTaken) : "Untimed"}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button onClick={() => startTest(selectedMode)}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Retake Test
            </Button>
            <Button variant="outline" onClick={() => setStage("setup")}>
              Choose Another Section
            </Button>
          </div>
        </Card>

        {/* Category / Topic Breakdown */}
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Target className="h-4 w-4 text-primary" />
            Section-Wise Breakdown
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(resultsStats.byCategory).map(([cat, stat]) => {
              const pct = Math.round((stat.correct / stat.total) * 100);
              return (
                <div key={cat} className="space-y-1.5 rounded-lg border p-3.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{cat as AptitudeCategory}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <Progress value={pct} className="h-2" />
                </div>
              );
            })}
          </div>
        </Card>

        {/* Step-by-step Solutions */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold tracking-tight">Question-by-Question Solutions</h2>
          {questions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <Card
                key={q.id}
                className={`space-y-3 p-5 ${
                  isCorrect ? "border-emerald-500/40" : "border-destructive/30"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">Q{idx + 1}</Badge>
                    <Badge variant="secondary">{q.category}</Badge>
                    <span className="text-xs text-muted-foreground">{q.topic}</span>
                  </div>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
                      <XCircle className="h-4 w-4" />
                      {chosen === undefined ? "Unanswered" : "Incorrect"}
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold">{q.question}</p>

                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isAnswer = optIdx === q.correctIndex;
                    const isUserPick = optIdx === chosen;
                    return (
                      <div
                        key={optIdx}
                        className={`rounded-lg border px-3 py-2 text-xs ${
                          isAnswer
                            ? "border-emerald-500 bg-emerald-500/10 font-medium text-emerald-700 dark:text-emerald-300"
                            : isUserPick
                              ? "border-destructive bg-destructive/10 text-destructive"
                              : "bg-muted/20 text-muted-foreground"
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}. {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-lg bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
                  <span className="font-semibold text-foreground">Shortcut / Solution: </span>
                  {q.explanation}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const isCurrentFlagged = currentQ ? !!flagged[currentQ.id] : false;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{selectedMode}</Badge>
            <span className="text-xs text-muted-foreground tabular-nums">
              {answeredCount}/{questions.length} answered
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {timedMode && (
            <Badge
              variant={secondsLeft < 60 ? "destructive" : "outline"}
              className="gap-1.5 px-3 py-1 text-sm tabular-nums"
            >
              <Clock className="h-3.5 w-3.5" />
              {formatTimer(secondsLeft)}
            </Badge>
          )}
          <Button
            size="sm"
            variant="default"
            onClick={() => handleSubmitTest(questions, answers)}
          >
            Submit Test
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
        {/* Active Question */}
        {currentQ && (
          <Card className="flex flex-col justify-between space-y-6 p-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    Question {currentIdx + 1} of {questions.length}
                  </Badge>
                  <Badge variant="secondary">{currentQ.category}</Badge>
                  <span className="text-xs text-muted-foreground">{currentQ.topic}</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={isCurrentFlagged ? "default" : "ghost"}
                  onClick={() =>
                    setFlagged((prev) => ({
                      ...prev,
                      [currentQ.id]: !prev[currentQ.id],
                    }))
                  }
                >
                  <Flag className="mr-1.5 h-3.5 w-3.5" />
                  {isCurrentFlagged ? "Marked for Review" : "Mark for Review"}
                </Button>
              </div>

              <h2 className="text-base font-semibold leading-relaxed">{currentQ.question}</h2>

              <div className="space-y-2.5">
                {currentQ.options.map((option, optIdx) => {
                  const selected = answers[currentQ.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQ.id]: optIdx,
                        }))
                      }
                      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-all ${
                        selected
                          ? "border-primary bg-accent/50 font-medium ring-1 ring-primary"
                          : "hover:border-primary/40 hover:bg-muted/30"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "bg-background text-muted-foreground"
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-t pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              {currentIdx + 1 < questions.length ? (
                <Button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => handleSubmitTest(questions, answers)}
                >
                  Submit Test
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Question Palette */}
        <Card className="h-fit space-y-4 p-4">
          <h3 className="text-sm font-semibold">Question Palette</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = answers[q.id] !== undefined;
              const isFlagged = !!flagged[q.id];
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition-all ${
                    isCurrent ? "ring-2 ring-primary ring-offset-1" : ""
                  } ${
                    isFlagged
                      ? "border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300"
                      : isAnswered
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                        : "bg-muted/30 text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="space-y-1.5 border-t pt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-emerald-500 bg-emerald-500/20" />
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border border-amber-500 bg-amber-500/20" />
              <span>Marked for Review</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded border bg-muted/30" />
              <span>Unanswered</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
