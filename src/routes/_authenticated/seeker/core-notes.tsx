import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Search,
} from "lucide-react";
import {
  CORE_NOTES_DATA,
  CORE_SUBJECTS,
  loadBookmarkedNoteIds,
  saveBookmarkedNoteIds,
  type CoreSubject,
} from "@/lib/interview-prep";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/seeker/core-notes")({
  component: CoreNotesPage,
});

function CoreNotesPage() {
  const [selectedSubject, setSelectedSubject] = useState<"All" | CoreSubject>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [quizMode, setQuizMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setBookmarkedIds(loadBookmarkedNoteIds());
  }, []);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveBookmarkedNoteIds(next);
      return next;
    });
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CORE_NOTES_DATA.filter((item) => {
      if (selectedSubject !== "All" && item.subject !== selectedSubject) return false;
      if (bookmarkedOnly && !bookmarkedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.topic.toLowerCase().includes(q) ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    });
  }, [selectedSubject, searchQuery, bookmarkedOnly, bookmarkedIds]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Core Notes &amp; FAQs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Bite-sized, 1–3 line interview-ready answers across CS fundamentals and behavioral rounds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={bookmarkedOnly ? "default" : "outline"}
            onClick={() => setBookmarkedOnly((v) => !v)}
          >
            <Bookmark className={`mr-1.5 h-4 w-4 ${bookmarkedOnly ? "fill-current" : ""}`} />
            Revise Later ({bookmarkedIds.length})
          </Button>
          <Button
            size="sm"
            variant={quizMode ? "default" : "outline"}
            onClick={() => {
              setQuizMode((v) => !v);
              setRevealedIds({});
            }}
          >
            {quizMode ? (
              <>
                <Eye className="mr-1.5 h-4 w-4" />
                Flashcard Mode: On
              </>
            ) : (
              <>
                <EyeOff className="mr-1.5 h-4 w-4" />
                Flashcard Mode
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Search & Subject Filter Pills */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics, questions, or keywords (e.g., ACID, deadlock, sliding window, STAR)..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["All", ...CORE_SUBJECTS] as const).map((subject) => {
            const count =
              subject === "All"
                ? CORE_NOTES_DATA.length
                : CORE_NOTES_DATA.filter((n) => n.subject === subject).length;
            const active = selectedSubject === subject;
            return (
              <Button
                key={subject}
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => setSelectedSubject(subject)}
                className="rounded-full"
              >
                {subject}
                <span className="ml-1.5 rounded-full bg-background/20 px-1.5 py-0.5 text-[11px] tabular-nums">
                  {count}
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing {filteredNotes.length} of {CORE_NOTES_DATA.length} high-yield revision cards
        </span>
        {quizMode && <span>Click any card to reveal its 1–3 line answer</span>}
      </div>

      {/* Cards Grid */}
      {filteredNotes.length === 0 ? (
        <Card className="p-10 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-muted-foreground" />
          <h3 className="mt-3 font-semibold">No matching notes found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search keyword or turning off the Revise Later filter.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredNotes.map((item) => {
            const isBookmarked = bookmarkedIds.includes(item.id);
            const isOpen = !quizMode || !!revealedIds[item.id];
            return (
              <Card
                key={item.id}
                className={`flex flex-col justify-between p-5 transition-colors ${
                  isBookmarked ? "border-primary/40 bg-accent/10" : ""
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="text-xs">
                        {item.subject}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {item.topic}
                      </Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(item.id)}
                      aria-label={isBookmarked ? "Remove bookmark" : "Bookmark for later"}
                      className={`rounded-md p-1.5 transition-colors hover:bg-muted ${
                        isBookmarked ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  <h3 className="text-sm font-semibold leading-snug">{item.question}</h3>

                  {quizMode && (
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      {isOpen ? (
                        <>
                          Hide Answer <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Reveal Answer <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}

                  {isOpen && (
                    <p className="rounded-lg bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">
                      {item.answer}
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
