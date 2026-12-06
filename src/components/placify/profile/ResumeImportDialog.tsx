import { useRef, useState } from "react";
import { FileText, Loader2, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { extractPdfText } from "@/lib/pdf-extract";
import {
  parseProfileFromResumeText,
  type ExtractedProfileData,
} from "@/components/placify/profile/resume-profile-parser";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface SavedResumeOption {
  id: string;
  file_name: string;
  is_primary: boolean;
  parsed_text: string | null;
}

type FieldKey = keyof ExtractedProfileData;

const FIELD_LABELS: { key: FieldKey; label: string; multiline?: boolean }[] = [
  { key: "full_name", label: "Full Name" },
  { key: "headline", label: "Headline / Job Title" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "location", label: "City" },
  { key: "education", label: "Education (Degree & College)" },
  { key: "linkedin_url", label: "LinkedIn URL" },
  { key: "github_url", label: "GitHub URL" },
  { key: "portfolio_url", label: "Portfolio URL" },
  { key: "summary", label: "Summary / Bio", multiline: true },
  { key: "skills", label: "Skills (comma-separated)" },
];

export function ResumeImportDialog({
  open,
  onOpenChange,
  savedResumes,
  currentValues,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savedResumes: SavedResumeOption[];
  currentValues: ExtractedProfileData;
  onApply: (updates: Partial<ExtractedProfileData>) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"source" | "preview">("source");
  const [parsing, setParsing] = useState(false);
  const [sourceName, setSourceName] = useState("");
  const [draft, setDraft] = useState<ExtractedProfileData | null>(null);
  const [selectedFields, setSelectedFields] = useState<Record<FieldKey, boolean>>({
    full_name: false,
    email: false,
    phone: false,
    location: false,
    headline: false,
    summary: false,
    linkedin_url: false,
    github_url: false,
    portfolio_url: false,
    skills: false,
    education: false,
  });

  const resetDialog = () => {
    setStep("source");
    setDraft(null);
    setSourceName("");
    setParsing(false);
  };

  const preparePreview = (text: string, label: string) => {
    const extracted = parseProfileFromResumeText(text);
    const nextSelected = {} as Record<FieldKey, boolean>;

    for (const { key } of FIELD_LABELS) {
      const hasExtracted =
        key === "skills" ? extracted.skills.length > 0 : Boolean(extracted[key].trim());
      const hasExisting =
        key === "skills" ? currentValues.skills.length > 0 : Boolean(currentValues[key].trim());
      // Never overwrite fields the user already filled unless they tick them to replace
      nextSelected[key] = hasExtracted && !hasExisting;
    }

    setDraft(extracted);
    setSelectedFields(nextSelected);
    setSourceName(label);
    setStep("preview");
  };

  const handleUseSavedResume = (resume: SavedResumeOption) => {
    preparePreview(resume.parsed_text || "", resume.file_name);
  };

  const handleUploadPdf = async (file: File | null) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please select a PDF file.");
      return;
    }
    setParsing(true);
    try {
      const text = await extractPdfText(file);
      preparePreview(text, file.name);
    } catch {
      // Per requirement: if parsing fails, leave fields blank without errors
      preparePreview("", file.name);
    } finally {
      setParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleConfirmApply = () => {
    if (!draft) return;
    const updates: Partial<ExtractedProfileData> = {};
    for (const { key } of FIELD_LABELS) {
      if (!selectedFields[key]) continue;
      if (key === "skills") {
        updates.skills = draft.skills;
      } else {
        updates[key] = draft[key];
      }
    }
    onApply(updates);
    onOpenChange(false);
    resetDialog();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) resetDialog();
      }}
    >
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Import Profile from Resume
          </DialogTitle>
          <DialogDescription>
            {step === "source"
              ? "Choose an already-uploaded resume or upload a PDF to extract your details."
              : `Review extracted values from "${sourceName}". Existing fields stay unchecked unless you choose to replace them.`}
          </DialogDescription>
        </DialogHeader>

        {step === "source" ? (
          <div className="space-y-4 py-2">
            {savedResumes.filter((r) => r.parsed_text).length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Your Uploaded Resumes
                </Label>
                <div className="space-y-2">
                  {savedResumes
                    .filter((r) => r.parsed_text)
                    .map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleUseSavedResume(r)}
                        className="flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors hover:border-primary/50 hover:bg-accent/30"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">{r.file_name}</span>
                        </div>
                        {r.is_primary && <Badge variant="secondary">Primary</Badge>}
                      </button>
                    ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Or Upload a PDF Resume
              </Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleUploadPdf(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={parsing}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition-colors hover:border-primary/60 hover:bg-accent/20"
              >
                {parsing ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="text-sm font-medium">Parsing PDF…</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-6 w-6 text-primary" />
                    <span className="text-sm font-medium">Click to upload PDF resume</span>
                    <span className="text-xs text-muted-foreground">
                      Parsed locally in your browser
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          draft && (
            <div className="space-y-3 py-2">
              {FIELD_LABELS.map(({ key, label, multiline }) => {
                const existingFilled =
                  key === "skills"
                    ? currentValues.skills.length > 0
                    : Boolean(currentValues[key].trim());
                const valueStr = key === "skills" ? draft.skills.join(", ") : draft[key];
                return (
                  <div key={key} className="space-y-1.5 rounded-lg border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-sm font-medium">
                        <Checkbox
                          checked={selectedFields[key]}
                          onCheckedChange={(checked) =>
                            setSelectedFields((prev) => ({ ...prev, [key]: Boolean(checked) }))
                          }
                        />
                        <span>{label}</span>
                      </label>
                      {existingFilled && (
                        <Badge variant="outline" className="text-[11px]">
                          Already filled (tick to replace)
                        </Badge>
                      )}
                    </div>

                    {multiline ? (
                      <Textarea
                        rows={2}
                        value={valueStr}
                        onChange={(e) =>
                          setDraft((prev) => (prev ? { ...prev, [key]: e.target.value } : prev))
                        }
                        placeholder="Not found in resume — you can type it here"
                      />
                    ) : (
                      <Input
                        value={valueStr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) => {
                            if (!prev) return prev;
                            if (key === "skills") {
                              return {
                                ...prev,
                                skills: val
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              };
                            }
                            return { ...prev, [key]: val };
                          });
                        }}
                        placeholder="Not found in resume — you can type it here"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )
        )}

        <DialogFooter className="gap-2">
          {step === "preview" && (
            <Button type="button" variant="ghost" onClick={() => setStep("source")}>
              Choose another resume
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {step === "preview" && (
            <Button type="button" onClick={handleConfirmApply}>
              Apply Selected Fields
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
