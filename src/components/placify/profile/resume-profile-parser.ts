export interface ExtractedProfileData {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  summary: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  skills: string[];
  education: string;
}

const KNOWN_SKILLS = [
  "React",
  "React.js",
  "TypeScript",
  "JavaScript",
  "Next.js",
  "Node.js",
  "Express",
  "Python",
  "Java",
  "C++",
  "C#",
  "C",
  "Go",
  "Rust",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Supabase",
  "Firebase",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Azure",
  "Tailwind CSS",
  "Tailwind",
  "HTML",
  "CSS",
  "GraphQL",
  "REST API",
  "Git",
  "GitHub",
  "FastAPI",
  "Django",
  "Flask",
  "Spring Boot",
  "Machine Learning",
  "Deep Learning",
  "TensorFlow",
  "PyTorch",
  "Pandas",
  "NumPy",
  "Figma",
  "Linux",
];

const SECTION_BREAK_RE =
  /\b(?:EDUCATION|EXPERIENCE|WORK EXPERIENCE|INTERNSHIPS?|PROJECTS?|TECHNICAL SKILLS|SKILLS|CERTIFICATIONS?|ACHIEVEMENTS?|SUMMARY|OBJECTIVE|PROFILE|ABOUT ME|PUBLICATIONS?|LANGUAGES?)\b/i;

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/[),.;]+$/, "");
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function toTitleCaseIfAllCaps(s: string): string {
  if (s === s.toUpperCase() && /[A-Z]/.test(s)) {
    return s
      .toLowerCase()
      .split(/\s+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
      .join(" ");
  }
  return s;
}

function extractName(text: string): string {
  // Check top chunk before email/phone/links/section headers
  const headChunk = text
    .slice(0, 220)
    .split(/[\n|•·]|https?:\/\/|www\.|[a-zA-Z0-9._%+-]+@|\+?\d[\d\s()-]{6,}/)[0]
    .replace(/\b(?:resume|curriculum vitae|cv)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  // Strip trailing section words if they leaked in
  const beforeSection = headChunk.split(SECTION_BREAK_RE)[0].trim();

  // Look for 2 to 4 alphabetic name words (supports Title Case or ALL CAPS)
  const words = beforeSection.split(/\s+/).filter((w) => /^[A-Za-z][A-Za-z.'-]*$/.test(w));
  if (words.length >= 2 && words.length <= 4) {
    return toTitleCaseIfAllCaps(words.join(" "));
  }
  if (words.length > 4) {
    return toTitleCaseIfAllCaps(words.slice(0, 3).join(" "));
  }

  // Fallback: check multi-line top lines
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  for (const line of lines.slice(0, 5)) {
    if (line.length < 3 || line.length > 45) continue;
    if (/@|http|www\.|\d{3,}/i.test(line)) continue;
    if (SECTION_BREAK_RE.test(line)) continue;
    const lineWords = line.split(/\s+/).filter((w) => /^[A-Za-z][A-Za-z.'-]*$/.test(w));
    if (lineWords.length >= 2 && lineWords.length <= 4) {
      return toTitleCaseIfAllCaps(lineWords.join(" "));
    }
  }
  return "";
}

function extractEducation(text: string): string {
  // Try to isolate the Education section first
  const eduSectionMatch = text.match(
    /\bEDUCATION\b[:\s-]*(.{10,320}?)(?=\b(?:EXPERIENCE|WORK EXPERIENCE|INTERNSHIPS?|PROJECTS?|TECHNICAL SKILLS|SKILLS|CERTIFICATIONS?|ACHIEVEMENTS?|SUMMARY|OBJECTIVE)\b|$)/is,
  );
  const searchPool = eduSectionMatch ? eduSectionMatch[1] : text;

  // Match degree + optional field + college/university
  const degreeMatch = searchPool.match(
    /\b((?:B\.?\s?Tech|B\.?\s?E\.?|M\.?\s?Tech|B\.?\s?Sc|M\.?\s?Sc|B\.?\s?C\.?\s?A|M\.?\s?C\.?\s?A|B\.?\s?S\.?|M\.?\s?S\.?|M\.?\s?B\.?\s?A|Bachelor(?:'s)?|Master(?:'s)?|Ph\.?D)[^|\n•]{0,110})/i,
  );
  if (degreeMatch) {
    return degreeMatch[1]
      .replace(/\b(?:CGPA|GPA|Percentage|Grade)\b.*$/i, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120);
  }

  // Fallback: match University / Institute / College name
  const instMatch = searchPool.match(
    /\b([A-Z][A-Za-z&.,'\s]{3,70}?(?:University|Institute of Technology|College|School of Engineering))\b/,
  );
  if (instMatch) {
    return instMatch[1].replace(/\s+/g, " ").trim().slice(0, 120);
  }

  return "";
}

function extractSummary(text: string): string {
  const match = text.match(
    /\b(?:PROFESSIONAL\s+SUMMARY|SUMMARY|ABOUT\s+ME|CAREER\s+OBJECTIVE|OBJECTIVE|PROFILE)\b[:\s-]*(.{20,380}?)(?=\b(?:EDUCATION|EXPERIENCE|WORK EXPERIENCE|INTERNSHIPS?|PROJECTS?|TECHNICAL SKILLS|SKILLS|CERTIFICATIONS?|ACHIEVEMENTS?)\b|$)/is,
  );
  if (!match) return "";
  return match[1].replace(/\s+/g, " ").trim().slice(0, 350);
}

export function parseProfileFromResumeText(rawText: string): ExtractedProfileData {
  const empty: ExtractedProfileData = {
    full_name: "",
    email: "",
    phone: "",
    location: "",
    headline: "",
    summary: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
    skills: [],
    education: "",
  };

  if (!rawText || typeof rawText !== "string" || !rawText.trim()) {
    return empty;
  }

  try {
    const text = rawText.replace(/\r/g, "");
    const flat = text.replace(/\s+/g, " ").trim();

    // Email
    const emailMatch = flat.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0].trim() : "";

    // Phone
    const phoneMatch = flat.match(
      /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}|\+\d{1,3}[\s.-]?\d{8,12}/,
    );
    const phone = phoneMatch ? phoneMatch[0].trim() : "";

    // Links
    const linkedinMatch = flat.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
    const githubMatch = flat.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
    const allUrls = flat.match(/https?:\/\/[^\s)>,]+/gi) || [];
    const portfolioRaw =
      allUrls.find((u) => !/linkedin\.com/i.test(u) && !/github\.com/i.test(u)) || "";

    // Name
    const full_name = extractName(text);

    // City / Location (look in top 400 chars first for City, State/Country)
    const headerSlice = flat.slice(0, 450);
    const locationMatch = headerSlice.match(
      /\b([A-Z][a-zA-Z]{2,20}(?:\s[A-Z][a-zA-Z]{2,15})?,\s*(?:[A-Z]{2}|India|USA|UK|Canada|Germany|Australia|Singapore|Remote))\b/,
    );

    // Headline
    const headlineMatch = headerSlice.match(
      /\b((?:Senior|Junior|Associate|Aspiring|Full[- ]?Stack|Front[- ]?End|Back[- ]?End|Software|Web|Data|ML|AI|Cloud|DevOps)\s+(?:Engineer|Developer|Architect|Analyst|Intern|Scientist|Student))\b/i,
    );

    // Education & Summary
    const education = extractEducation(flat);
    const summary = extractSummary(flat);

    // Skills
    const lower = flat.toLowerCase();
    const skills = KNOWN_SKILLS.filter((skill) => {
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?:^|[^a-z0-9])${escaped.toLowerCase()}(?:$|[^a-z0-9])`).test(lower);
    });

    return {
      full_name,
      email,
      phone,
      location: locationMatch ? locationMatch[1].trim() : "",
      headline: headlineMatch ? headlineMatch[1].trim() : "",
      summary,
      linkedin_url: linkedinMatch ? normalizeUrl(linkedinMatch[0]) : "",
      github_url: githubMatch ? normalizeUrl(githubMatch[0]) : "",
      portfolio_url: portfolioRaw ? normalizeUrl(portfolioRaw) : "",
      skills,
      education,
    };
  } catch {
    return empty;
  }
}
