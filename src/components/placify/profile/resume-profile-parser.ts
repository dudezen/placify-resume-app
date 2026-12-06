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
  "TypeScript",
  "JavaScript",
  "Next.js",
  "Node.js",
  "Express",
  "Python",
  "Java",
  "C++",
  "C#",
  "Go",
  "Rust",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Supabase",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Azure",
  "Tailwind CSS",
  "HTML",
  "CSS",
  "GraphQL",
  "REST API",
  "Git",
  "FastAPI",
  "Django",
  "Flask",
  "Spring Boot",
  "Machine Learning",
  "TensorFlow",
  "PyTorch",
  "Figma",
];

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/[),.;]+$/, "");
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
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
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    // Email
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0].trim() : "";

    // Phone
    const phoneMatch = text.match(
      /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}|\+?\d{10,13}/,
    );
    const phone = phoneMatch ? phoneMatch[0].trim() : "";

    // Links
    const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
    const githubMatch = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i);
    const allUrls = text.match(/https?:\/\/[^\s)>,]+/gi) || [];
    const portfolioRaw =
      allUrls.find(
        (u) => !/linkedin\.com/i.test(u) && !/github\.com/i.test(u),
      ) || "";

    // Name (first plausible short line without email/url/digits)
    const firstLine = lines.slice(0, 4).find((line) => {
      if (line.length < 3 || line.length > 48) return false;
      if (/@|http|www\.|\d{3,}/i.test(line)) return false;
      const words = line.split(/\s+/);
      return words.length >= 2 && words.length <= 4;
    });

    // Location (City, State or City, Country pattern)
    const locationMatch = text.match(
      /\b([A-Z][a-zA-Z\s]{2,20},\s*(?:[A-Z]{2}|India|USA|UK|Canada|Germany|Remote))\b/,
    );

    // Headline (e.g. Software Engineer, Full-Stack Developer, etc.)
    const headlineMatch = text.match(
      /\b((?:Senior|Junior|Associate|Full[- ]?Stack|Front[- ]?End|Back[- ]?End|Software|Web|Data|ML|AI|Cloud|DevOps)\s+(?:Engineer|Developer|Architect|Analyst|Intern|Scientist))\b/i,
    );

    // Education
    const eduLine = lines.find((line) =>
      /\b(B\.?Tech|B\.?E\.?|M\.?Tech|B\.?S\.?|M\.?S\.?|Bachelor|Master|University|Institute of Technology|College)\b/i.test(
        line,
      ),
    );

    // Summary (paragraph after Summary / Objective / Profile header, or 2nd/3rd substantial line)
    let summary = "";
    const summaryIdx = lines.findIndex((l) =>
      /^(summary|professional summary|about|profile|objective)\b[:\s]*$/i.test(l),
    );
    if (summaryIdx !== -1 && lines[summaryIdx + 1]) {
      summary = lines.slice(summaryIdx + 1, summaryIdx + 3).join(" ").slice(0, 350);
    }

    // Skills
    const lower = text.toLowerCase();
    const skills = KNOWN_SKILLS.filter((skill) => {
      const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?:^|[^a-z0-9])${escaped.toLowerCase()}(?:$|[^a-z0-9])`).test(lower);
    });

    return {
      full_name: firstLine || "",
      email,
      phone,
      location: locationMatch ? locationMatch[1].trim() : "",
      headline: headlineMatch ? headlineMatch[1].trim() : "",
      summary,
      linkedin_url: linkedinMatch ? normalizeUrl(linkedinMatch[0]) : "",
      github_url: githubMatch ? normalizeUrl(githubMatch[0]) : "",
      portfolio_url: portfolioRaw ? normalizeUrl(portfolioRaw) : "",
      skills,
      education: eduLine ? eduLine.slice(0, 140) : "",
    };
  } catch {
    return empty;
  }
}
