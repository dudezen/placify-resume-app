import { useRef, useState } from "react";
import { Camera, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_IMAGE_EXTS = ["jpg", "jpeg", "png", "webp"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

export function getInitials(name: string, email?: string | null): string {
  const source = name.trim() || email?.trim() || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileAvatar({
  avatarUrl,
  name,
  email,
  size = "lg",
}: {
  avatarUrl: string | null | undefined;
  name: string;
  email?: string | null;
  size?: "md" | "lg";
}) {
  const sizeClass = size === "lg" ? "h-20 w-20 text-xl" : "h-16 w-16 text-lg";

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name || "Profile avatar"}
        className={`${sizeClass} shrink-0 rounded-full border object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-[image:var(--gradient-primary)] font-bold text-primary-foreground shadow-[var(--shadow-soft)]`}
    >
      {getInitials(name, email)}
    </div>
  );
}

export function ProfileAvatarEditor({
  userId,
  avatarUrl,
  name,
  email,
  onAvatarChange,
}: {
  userId: string;
  avatarUrl: string | null;
  name: string;
  email?: string | null;
  onAvatarChange: (nextUrl: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleSelectFile = async (file: File | null) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_IMAGE_TYPES.includes(file.type) && !ALLOWED_IMAGE_EXTS.includes(ext)) {
      toast.error("Please upload a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Image must be 2 MB or smaller.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploading(true);

    try {
      const normalizedExt = ext === "jpeg" ? "jpg" : ext || "png";
      const filePath = `${userId}/avatar.${normalizedExt}`;

      const { error: uploadErr } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
          contentType: file.type || `image/${normalizedExt}`,
        });

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(filePath);
      const cacheBustedUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      const { error: dbErr } = await supabase
        .from("profiles")
        .update({ avatar_url: cacheBustedUrl } as unknown as { updated_at?: string })
        .eq("id", userId);

      if (dbErr) throw dbErr;

      onAvatarChange(cacheBustedUrl);
      toast.success("Profile photo updated");
    } catch (err) {
      // Keep existing photo unchanged on failure
      setPreviewUrl(null);
      toast.error(err instanceof Error ? err.message : "Failed to upload photo.");
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localPreview);
      setPreviewUrl(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemovePhoto = async () => {
    setUploading(true);
    try {
      // Remove any known avatar extension in user's folder
      const candidates = ["jpg", "jpeg", "png", "webp"].map((ext) => `${userId}/avatar.${ext}`);
      await supabase.storage.from("avatars").remove(candidates);

      const { error: dbErr } = await supabase
        .from("profiles")
        .update({ avatar_url: null } as unknown as { updated_at?: string })
        .eq("id", userId);

      if (dbErr) throw dbErr;

      onAvatarChange(null);
      toast.success("Profile photo removed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove photo.");
    } finally {
      setUploading(false);
    }
  };

  const displayUrl = previewUrl || avatarUrl;

  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      <div className="relative">
        <ProfileAvatar avatarUrl={displayUrl} name={name} email={email} size="lg" />
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
        />
        <div className="flex flex-wrap items-center gap-2">
          {!avatarUrl ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="mr-1.5 h-3.5 w-3.5" />
              Upload photo
            </Button>
          ) : (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
              >
                <Camera className="mr-1.5 h-3.5 w-3.5" />
                Change photo
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={uploading}
                onClick={handleRemovePhoto}
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Remove photo
              </Button>
            </>
          )}
        </div>
        <p className="text-xs text-muted-foreground">JPG, PNG, or WEBP · Max 2 MB</p>
      </div>
    </div>
  );
}
