import { extractPdfText } from "@/lib/pdf-extract";

export const ACCEPTED_RESUME_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt"] as const;

export const ACCEPTED_RESUME_INPUT =
  ".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

export const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export type FileFormatBadge = "PDF" | "DOCX" | "DOC" | "TXT" | "FILE";

export function getFileExtensionBadge(fileName: string): FileFormatBadge {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) return "PDF";
  if (lower.endsWith(".docx")) return "DOCX";
  if (lower.endsWith(".doc")) return "DOC";
  if (lower.endsWith(".txt")) return "TXT";
  return "FILE";
}

export function isSupportedResumeFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  if (ACCEPTED_RESUME_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
    return true;
  }
  const allowedMimes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ];
  return allowedMimes.includes(file.type);
}

/**
 * Graceful client-side fallback for legacy binary .doc files:
 * extracts readable ASCII/UTF-8 text runs while filtering binary noise.
 */
function extractLegacyDocText(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const runs: string[] = [];
  let current = "";

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if ((b >= 32 && b <= 126) || b === 9 || b === 10 || b === 13) {
      current += String.fromCharCode(b);
    } else {
      if (current.trim().length >= 4) {
        runs.push(current.trim());
      }
      current = "";
    }
  }
  if (current.trim().length >= 4) {
    runs.push(current.trim());
  }

  const filtered = runs
    .filter((run) => {
      // Filter out Word binary metadata markers
      if (/^(Microsoft Word|Word\.Document|Root Entry|SummaryInformation|DocumentSummaryInformation|CompObj|1Table|0Table)$/i.test(run)) {
        return false;
      }
      // Keep segments with at least some alphabetic words
      return /[a-zA-Z]{2,}/.test(run);
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return filtered;
}

export async function extractResumeText(file: File): Promise<string> {
  if (!isSupportedResumeFile(file)) {
    throw new Error("Unsupported file format. Please upload a PDF, DOC, DOCX, or TXT file.");
  }
  if (file.size > MAX_RESUME_SIZE_BYTES) {
    throw new Error("File is too large (max 10MB).");
  }

  const lower = file.name.toLowerCase();

  if (lower.endsWith(".txt") || file.type === "text/plain") {
    const text = (await file.text()).trim();
    if (text.length < 20) {
      throw new Error("The text file appears to be empty or too short.");
    }
    return text;
  }

  if (lower.endsWith(".pdf") || file.type === "application/pdf") {
    const text = await extractPdfText(file);
    if (text.length < 20) {
      throw new Error(
        "Could not extract readable text from this PDF (it may be scanned or image-based). Try a text-based PDF, DOCX, or paste your resume.",
      );
    }
    return text;
  }

  if (
    lower.endsWith(".docx") ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const mammoth = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = (result.value || "").replace(/\s+\n/g, "\n").trim();
    if (text.length < 20) {
      throw new Error("Could not extract readable text from this DOCX file.");
    }
    return text;
  }

  if (lower.endsWith(".doc") || file.type === "application/msword") {
    const arrayBuffer = await file.arrayBuffer();
    const text = extractLegacyDocText(arrayBuffer);
    if (text.length < 40) {
      throw new Error(
        "Legacy binary .doc file could not be cleanly parsed in the browser. Please save as .docx or .pdf, or paste your resume text.",
      );
    }
    return text;
  }

  throw new Error("Unsupported file format. Please upload a PDF, DOC, DOCX, or TXT file.");
}

export function extractQuickSkills(text: string): string[] {
  const catalog = [
    "React",
    "TypeScript",
    "JavaScript",
    "Next.js",
    "Node.js",
    "Python",
    "Java",
    "C++",
    "SQL",
    "PostgreSQL",
    "MongoDB",
    "Redis",
    "Docker",
    "Kubernetes",
    "AWS",
    "Git",
    "Tailwind",
    "GraphQL",
    "REST API",
    "FastAPI",
    "Django",
    "Spring Boot",
    "Machine Learning",
  ];
  const lower = text.toLowerCase();
  return catalog.filter((skill) => lower.includes(skill.toLowerCase())).slice(0, 6);
}
