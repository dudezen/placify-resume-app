import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Briefcase,
  ExternalLink,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  ProfileAvatar,
  ProfileAvatarEditor,
  avatarFallbackStorageKey,
} from "@/components/placify/profile/ProfileAvatarEditor";
import {
  ResumeImportDialog,
  type SavedResumeOption,
} from "@/components/placify/profile/ResumeImportDialog";
import type { ExtractedProfileData } from "@/components/placify/profile/resume-profile-parser";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/seeker/profile")({
  component: ProfilePage,
});

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    "Enter a valid URL starting with http:// or https://",
  );

const profileFormSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required (min 2 characters)"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().max(30, "Phone number is too long"),
  location: z.string().trim().max(100, "City is too long"),
  headline: z.string().trim().max(120, "Headline is too long"),
  summary: z.string().trim().max(1000, "Summary must be under 1000 characters"),
  linkedin_url: optionalUrlSchema,
  github_url: optionalUrlSchema,
  portfolio_url: optionalUrlSchema,
  education: z.string().trim().max(200, "Education is too long"),
  skills: z.array(z.string().trim().min(1)).max(30),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface ExtendedProfileRow {
  id: string;
  full_name: string;
  role: string;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  headline?: string | null;
  summary?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  portfolio_url?: string | null;
  skills?: string[] | null;
  education?: string | null;
  avatar_url?: string | null;
}

function ProfilePage() {
  const { user, profile: authProfile, refreshProfile } = useAuth();
  const qc = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const {
    data: profileRow,
    isLoading,
    error: loadError,
  } = useQuery({
    queryKey: ["seeker-extended-profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      let localExt: Partial<ExtendedProfileRow> = {};
      try {
        const raw = window.localStorage.getItem(`skillsync_seeker_profile_${user.id}`);
        if (raw) localExt = JSON.parse(raw) as Partial<ExtendedProfileRow>;
      } catch {
        // ignore
      }
      const localAvatar = window.localStorage.getItem(avatarFallbackStorageKey(user.id));
      const row = (data as ExtendedProfileRow | null) ?? null;
      return {
        ...localExt,
        ...(row ?? {}),
        avatar_url: row?.avatar_url || localAvatar || localExt.avatar_url || null,
      } as ExtendedProfileRow;
    },
  });

  const { data: savedResumes = [] } = useQuery({
    queryKey: ["seeker-profile-resumes", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("id, file_name, is_primary, parsed_text")
        .order("created_at", { ascending: false });
      if (error) return [] as SavedResumeOption[];
      return (data || []) as SavedResumeOption[];
    },
  });

  const authFallbackName =
    (typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "") ||
    authProfile?.full_name ||
    "";
  const authFallbackEmail = user?.email || "";

  const defaultValues = useMemo<ProfileFormValues>(
    () => ({
      full_name: profileRow?.full_name?.trim() || authFallbackName,
      email: profileRow?.email?.trim() || authFallbackEmail,
      phone: profileRow?.phone || "",
      location: profileRow?.location || "",
      headline: profileRow?.headline || "",
      summary: profileRow?.summary || "",
      linkedin_url: profileRow?.linkedin_url || "",
      github_url: profileRow?.github_url || "",
      portfolio_url: profileRow?.portfolio_url || "",
      education: profileRow?.education || "",
      skills: Array.isArray(profileRow?.skills) ? profileRow.skills : [],
    }),
    [profileRow, authFallbackName, authFallbackEmail],
  );

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues,
  });

  useEffect(() => {
    form.reset(defaultValues);
    setAvatarUrl(profileRow?.avatar_url ?? null);
  }, [defaultValues, profileRow?.avatar_url, form]);

  const currentSkills = form.watch("skills");

  const completionPercentage = useMemo(() => {
    const checks = [
      Boolean(defaultValues.full_name.trim()),
      Boolean(defaultValues.email.trim()),
      Boolean(defaultValues.phone.trim()),
      Boolean(defaultValues.location.trim()),
      Boolean(defaultValues.headline.trim()),
      Boolean(defaultValues.summary.trim()),
      Boolean(defaultValues.linkedin_url.trim() || defaultValues.github_url.trim() || defaultValues.portfolio_url.trim()),
      defaultValues.skills.length > 0,
      Boolean(defaultValues.education.trim()),
      Boolean(avatarUrl),
    ];
    const filled = checks.filter(Boolean).length;
    return Math.round((filled / checks.length) * 100);
  }, [defaultValues, avatarUrl]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user) return;
    try {
      const payload = {
        id: user.id,
        full_name: values.full_name,
        email: values.email,
        phone: values.phone || null,
        location: values.location || null,
        headline: values.headline || null,
        summary: values.summary || null,
        linkedin_url: values.linkedin_url || null,
        github_url: values.github_url || null,
        portfolio_url: values.portfolio_url || null,
        education: values.education || null,
        skills: values.skills,
        avatar_url: avatarUrl,
      };

      const { error } = await supabase
        .from("profiles")
        .upsert(payload as unknown as { id: string; full_name: string }, { onConflict: "id" });

      if (error) {
        // If remote DB hasn't run the extended profile migration yet, save core full_name + local extended fallback
        const { error: baseErr } = await supabase
          .from("profiles")
          .upsert({ id: user.id, full_name: values.full_name }, { onConflict: "id" });
        if (baseErr) throw baseErr;
      }

      window.localStorage.setItem(`skillsync_seeker_profile_${user.id}`, JSON.stringify(payload));

      toast.success("Profile updated");
      setIsEditing(false);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["seeker-extended-profile", user.id] }),
        refreshProfile(),
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile.");
    }
  };

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (currentSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkillInput("");
      return;
    }
    form.setValue("skills", [...currentSkills, trimmed], { shouldDirty: true });
    setSkillInput("");
  };

  const handleRemoveSkill = (skill: string) => {
    form.setValue(
      "skills",
      currentSkills.filter((s) => s !== skill),
      { shouldDirty: true },
    );
  };

  const handleApplyResumeImport = (updates: Partial<ExtractedProfileData>) => {
    const keys = Object.keys(updates) as Array<keyof ExtractedProfileData>;
    if (keys.length === 0) {
      toast.info("No fields selected to import.");
      return;
    }
    for (const key of keys) {
      const val = updates[key];
      if (val !== undefined) {
        form.setValue(key, val as never, { shouldDirty: true, shouldValidate: true });
      }
    }
    setIsEditing(true);
    toast.success("Imported selected resume fields — review and click Save changes.");
  };

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-3xl items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="p-6 text-sm text-destructive">
          Could not load your profile. Please refresh the page.
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal details, skills, and links.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setImportOpen(true)}>
            <FileText className="mr-1.5 h-4 w-4" />
            Import from resume
          </Button>
          {!isEditing && (
            <Button type="button" size="sm" onClick={() => setIsEditing(true)}>
              <Pencil className="mr-1.5 h-4 w-4" />
              Edit profile
            </Button>
          )}
        </div>
      </div>

      {/* Completion Indicator */}
      <Card className="p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Profile completion</span>
          <span className="font-semibold text-primary tabular-nums">{completionPercentage}% complete</span>
        </div>
        <Progress value={completionPercentage} className="mt-2 h-2" />
      </Card>

      {isEditing ? (
        <Card className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {user && (
              <div className="border-b pb-5">
                <Label className="mb-3 block text-sm font-medium">Profile Photo</Label>
                <ProfileAvatarEditor
                  userId={user.id}
                  avatarUrl={avatarUrl}
                  name={form.watch("full_name")}
                  email={form.watch("email")}
                  onAvatarChange={(nextUrl) => {
                    setAvatarUrl(nextUrl);
                    qc.invalidateQueries({ queryKey: ["seeker-extended-profile", user.id] });
                  }}
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="full_name">Full name</Label>
                <Input id="full_name" {...form.register("full_name")} placeholder="Alex Rivera" />
                {form.formState.errors.full_name && (
                  <p className="text-xs text-destructive">{form.formState.errors.full_name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="headline">Headline / Job title</Label>
                <Input
                  id="headline"
                  {...form.register("headline")}
                  placeholder="Full-Stack Software Engineer"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...form.register("email")} placeholder="you@example.com" />
                {form.formState.errors.email && (
                  <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...form.register("phone")} placeholder="+1 555-234-5678" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location">City</Label>
                <Input id="location" {...form.register("location")} placeholder="Bengaluru" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="education">Education (Latest degree &amp; college)</Label>
                <Input
                  id="education"
                  {...form.register("education")}
                  placeholder="B.Tech in Computer Science, NIT"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="summary">Summary / Bio</Label>
              <Textarea
                id="summary"
                rows={4}
                {...form.register("summary")}
                placeholder="Write a brief overview of your experience, projects, and target roles…"
              />
              {form.formState.errors.summary && (
                <p className="text-xs text-destructive">{form.formState.errors.summary.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="linkedin_url">LinkedIn URL</Label>
                <Input
                  id="linkedin_url"
                  {...form.register("linkedin_url")}
                  placeholder="https://linkedin.com/in/..."
                />
                {form.formState.errors.linkedin_url && (
                  <p className="text-xs text-destructive">{form.formState.errors.linkedin_url.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="github_url">GitHub URL</Label>
                <Input
                  id="github_url"
                  {...form.register("github_url")}
                  placeholder="https://github.com/..."
                />
                {form.formState.errors.github_url && (
                  <p className="text-xs text-destructive">{form.formState.errors.github_url.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="portfolio_url">Portfolio URL</Label>
                <Input
                  id="portfolio_url"
                  {...form.register("portfolio_url")}
                  placeholder="https://yourportfolio.dev"
                />
                {form.formState.errors.portfolio_url && (
                  <p className="text-xs text-destructive">{form.formState.errors.portfolio_url.message}</p>
                )}
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-2">
              <Label>Skills</Label>
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g. React, Python, SQL)"
                />
                <Button type="button" variant="outline" onClick={handleAddSkill}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add
                </Button>
              </div>
              {currentSkills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {currentSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="gap-1 pr-1">
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="rounded-full p-0.5 hover:bg-muted"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  form.reset(defaultValues);
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="space-y-6 p-6">
          {/* Top Identity Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <ProfileAvatar
                avatarUrl={avatarUrl}
                name={defaultValues.full_name}
                email={defaultValues.email}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold">
                    {defaultValues.full_name || "Add your full name"}
                  </h2>
                  <Badge variant="secondary">{authProfile?.role || "seeker"}</Badge>
                </div>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Briefcase className="h-3.5 w-3.5 text-primary" />
                  {defaultValues.headline || "Add your headline or target role"}
                </p>
              </div>
            </div>
          </div>

          {/* Contact & Location */}
          <div className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate">{defaultValues.email || "Add your email"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <span className={defaultValues.phone ? "" : "text-muted-foreground"}>
                {defaultValues.phone || "Add your phone number"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <span className={defaultValues.location ? "" : "text-muted-foreground"}>
                {defaultValues.location || "Add your city"}
              </span>
            </div>
          </div>

          {/* Education */}
          <div className="space-y-1 border-t pt-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <GraduationCap className="h-3.5 w-3.5 text-primary" />
              Education
            </div>
            <p className={`text-sm ${defaultValues.education ? "" : "text-muted-foreground"}`}>
              {defaultValues.education || "Add your latest degree and college"}
            </p>
          </div>

          {/* Summary */}
          <div className="space-y-1 border-t pt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Summary
            </div>
            <p
              className={`text-sm leading-relaxed ${
                defaultValues.summary ? "" : "text-muted-foreground"
              }`}
            >
              {defaultValues.summary || "Add a short bio or professional summary"}
            </p>
          </div>

          {/* Skills */}
          <div className="space-y-2 border-t pt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Skills
            </div>
            {defaultValues.skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {defaultValues.skills.map((skill) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Add your technical and core skills
              </p>
            )}
          </div>

          {/* Links */}
          <div className="space-y-2 border-t pt-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Links
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <ProfileLink
                href={defaultValues.linkedin_url}
                icon={<Linkedin className="h-4 w-4" />}
                label="LinkedIn"
                emptyText="Add LinkedIn"
              />
              <ProfileLink
                href={defaultValues.github_url}
                icon={<Github className="h-4 w-4" />}
                label="GitHub"
                emptyText="Add GitHub"
              />
              <ProfileLink
                href={defaultValues.portfolio_url}
                icon={<Globe className="h-4 w-4" />}
                label="Portfolio"
                emptyText="Add Portfolio"
              />
            </div>
          </div>
        </Card>
      )}

      <ResumeImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        savedResumes={savedResumes}
        currentValues={{
          ...defaultValues,
        }}
        onApply={handleApplyResumeImport}
      />
    </div>
  );
}

function ProfileLink({
  href,
  icon,
  label,
  emptyText,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  emptyText: string;
}) {
  if (!href) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-1.5 text-xs text-muted-foreground">
        {icon}
        {emptyText}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/50 hover:bg-accent/30"
    >
      {icon}
      {label}
      <ExternalLink className="h-3 w-3 text-muted-foreground" />
    </a>
  );
}
