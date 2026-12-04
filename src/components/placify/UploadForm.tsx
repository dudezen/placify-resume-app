import { useCallback, useRef, useState } from "react";
import { Upload, FileText, Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  ACCEPTED_RESUME_INPUT,
  MAX_RESUME_SIZE_BYTES,
  extractResumeText,
  getFileExtensionBadge,
  isSupportedResumeFile,
} from "@/lib/document-extract";
import { useServerFn } from "@tanstack/react-start";
import { analyzeResume, type Analysis } from "@/lib/analyze.functions";

interface Props {
  onResult: (result: Analysis) => void;
}

export function UploadForm({ onResult }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [pasteMode, setPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [jd, setJd] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const analyzeFn = useServerFn(analyzeResume);

  const handleFile = useCallback(async (f: File | null) => {
    if (!f) return;
    if (!isSupportedResumeFile(f)) {
      toast.error("Unsupported file. Please upload a PDF, DOC, DOCX, or TXT file.");
      return;
    }
    if (f.size > MAX_RESUME_SIZE_BYTES) {
      toast.error("File too large. Max 10MB.");
      return;
    }

    setExtracting(true);
    try {
      const text = await extractResumeText(f);
      setFile(f);
      setExtractedText(text);
      toast.success(`Parsed ${f.name} (${getFileExtensionBadge(f.name)})`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to extract text from document.";
      toast.error(msg);
      setFile(null);
      setExtractedText("");
    } finally {
      setExtracting(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }, []);

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setExtractedText("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resumeText = pasteMode ? pastedText.trim() : extractedText.trim();
    if (!resumeText || resumeText.length < 20) {
      return toast.error(
        pasteMode
          ? "Please paste your resume text (min 20 characters)."
          : "Upload a resume file (PDF, DOC, DOCX, or TXT).",
      );
    }
    if (jd.trim().length < 20) return toast.error("Paste a job description (min 20 chars).");

    setLoading(true);
    try {
      const result = await analyzeFn({ data: { resumeText, jd: jd.trim() } });
      onResult(result);
      toast.success("Analysis complete");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Analysis failed.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 md:p-8 shadow-[var(--shadow-soft)]">
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label className="text-sm font-medium">
              Resume (PDF, DOC, DOCX, TXT)
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setPasteMode((v) => !v)}
            >
              {pasteMode ? "Upload file instead" : "Or paste resume text"}
            </Button>
          </div>

          {pasteMode ? (
            <Textarea
              rows={7}
              placeholder="Paste your resume content here…"
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              className="resize-y"
            />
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
                handleFile(e.dataTransfer.files?.[0] ?? null);
              }}
              onClick={() => !extracting && inputRef.current?.click()}
              className={`group cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all ${
                dragOver
                  ? "border-primary bg-accent/40"
                  : "border-border hover:border-primary/60 hover:bg-accent/20"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_RESUME_INPUT}
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
              />
              {extracting ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <div className="text-sm font-medium">Extracting text from document…</div>
                </div>
              ) : file ? (
                <div className="flex items-center justify-center gap-3 text-foreground">
                  <FileText className="h-6 w-6 shrink-0 text-primary" />
                  <div className="text-left">
                    <div className="flex items-center gap-2 font-medium">
                      <span>{file.name}</span>
                      <Badge variant="secondary" className="text-[11px]">
                        {getFileExtensionBadge(file.name)}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB · {extractedText.length.toLocaleString()} chars extracted · click to change
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="ml-2 h-7 w-7"
                    onClick={clearFile}
                    aria-label="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="rounded-full bg-accent p-3 transition-transform group-hover:scale-110">
                    <Upload className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-sm font-medium">
                    Drop your PDF, DOC, DOCX, or TXT here or click to upload
                  </div>
                  <div className="text-xs text-muted-foreground">Max 10MB · Parsed locally in your browser</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="jd" className="text-sm font-medium">
            Job Description
          </Label>
          <Textarea
            id="jd"
            placeholder="Paste the full job description here…"
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={10}
            className="resize-y"
          />
        </div>

        <Button
          type="submit"
          disabled={loading || extracting}
          size="lg"
          className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-elegant)] hover:opacity-95"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Analyze Resume
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
