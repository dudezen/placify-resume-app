import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Brain, CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Login — Skill Sync AI" }] }),
});

type ForgotStep = "closed" | "email" | "reset" | "success";

function LoginPage() {
  const navigate = useNavigate();
  const { session, profile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // UI-only Forgot Password simulation state
  const [forgotStep, setForgotStep] = useState<ForgotStep>("closed");
  const [resetEmail, setResetEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetError, setResetError] = useState("");

  useEffect(() => {
    if (session && profile) {
      navigate({
        to: profile.role === "recruiter" ? "/recruiter/dashboard" : "/seeker/dashboard",
        replace: true,
      });
    }
  }, [session, profile, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome back");
  };

  const openForgotFlow = () => {
    setResetEmail(email.trim() || "");
    setNewPassword("");
    setConfirmPassword("");
    setResetError("");
    setForgotStep("email");
  };

  const handleForgotEmailContinue = (e: FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !resetEmail.includes("@")) {
      setResetError("Please enter a valid email address.");
      return;
    }
    setResetError("");
    setForgotStep("reset");
  };

  const handleResetPasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setResetError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    setResetError("");
    setForgotStep("success");
    setEmail(resetEmail);
  };

  const returnToLogin = () => {
    setForgotStep("closed");
    setNewPassword("");
    setConfirmPassword("");
    setResetError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[image:var(--gradient-soft)] px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[image:var(--gradient-primary)]">
            <Brain className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold">Skill Sync AI</span>
        </Link>

        <div className="rounded-2xl border bg-card p-8 shadow-[var(--shadow-soft)]">
          {forgotStep === "closed" ? (
            <>
              <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
              <p className="mt-1 text-sm text-muted-foreground">Sign in to continue.</p>

              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <button
                      type="button"
                      onClick={openForgotFlow}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                No account?{" "}
                <Link to="/signup" className="font-medium text-primary hover:underline">
                  Create one
                </Link>
              </p>
            </>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-primary">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Reset password</h1>
                  <p className="text-xs text-muted-foreground">
                    {forgotStep === "email" && "Step 1 of 2 · Enter your account email"}
                    {forgotStep === "reset" && "Step 2 of 2 · Choose a new password"}
                    {forgotStep === "success" && "Password reset complete"}
                  </p>
                </div>
              </div>

              {forgotStep === "email" && (
                <form onSubmit={handleForgotEmailContinue} className="space-y-4">
                  <div>
                    <Label htmlFor="reset-email">Account Email</Label>
                    <Input
                      id="reset-email"
                      type="email"
                      placeholder="alex.rivera@gmail.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  {resetError && <p className="text-xs text-destructive">{resetError}</p>}
                  <Button type="submit" className="w-full">
                    Continue
                  </Button>
                </form>
              )}

              {forgotStep === "reset" && (
                <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                  <div className="rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                    Resetting password for <span className="font-medium text-foreground">{resetEmail}</span>
                  </div>
                  <div>
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="At least 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="mt-1"
                    />
                  </div>
                  {resetError && <p className="text-xs text-destructive">{resetError}</p>}
                  <Button type="submit" className="w-full">
                    Reset Password
                  </Button>
                </form>
              )}

              {forgotStep === "success" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-semibold">
                          Password updated! You can now log in with your new password.
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button type="button" className="w-full" onClick={returnToLogin}>
                    Return to Login
                  </Button>
                </div>
              )}

              {forgotStep !== "success" && (
                <button
                  type="button"
                  onClick={returnToLogin}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Login
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
