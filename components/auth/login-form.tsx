"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Github, Chrome, Twitter, Mail, AlertCircle, CheckCircle2, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  callbackUrl?: string;
  error?: string;
  verify?: string;
}

const errorMessages: Record<string, string> = {
  OAuthSignin: "Error signing in with OAuth provider",
  OAuthCallback: "Error during OAuth callback",
  OAuthCreateAccount: "Could not create account",
  EmailCreateAccount: "Could not create account with this email",
  Callback: "Error in callback",
  OAuthAccountNotLinked: "Account already linked to another provider",
  EmailSignin: "Failed to send magic link",
  CredentialsSignin: "Invalid credentials",
  blocked: "Your account has been blocked",
  default: "An error occurred. Please try again.",
};

export function LoginForm({ callbackUrl, error, verify }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  const redirectUrl = callbackUrl || "/";

  const handleOAuth = async (provider: string) => {
    setLoading(provider);
    await signIn(provider, { callbackUrl: redirectUrl });
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading("email");
    const result = await signIn("resend", {
      email,
      callbackUrl: redirectUrl,
      redirect: false,
    });

    if (result?.ok) {
      setEmailSent(true);
    }
    setLoading(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md space-y-6"
    >
      {/* Logo */}
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg">
          <Zap className="h-7 w-7 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to your account to continue</p>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMessages[error] ?? errorMessages.default}
        </div>
      )}

      {/* Email sent confirmation */}
      {verify && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Check your email for the magic link!
        </div>
      )}

      {emailSent ? (
        <div className="rounded-xl border bg-card p-6 text-center shadow-sm">
          <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
          <h2 className="font-semibold">Check your inbox</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            We sent a magic link to <strong>{email}</strong>
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-4"
            onClick={() => setEmailSent(false)}
          >
            Try a different email
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
          {/* OAuth providers */}
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleOAuth("google")}
              disabled={!!loading}
            >
              {loading === "google" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Chrome className="mr-2 h-4 w-4" />
              )}
              Continue with Google
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleOAuth("github")}
              disabled={!!loading}
            >
              {loading === "github" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Github className="mr-2 h-4 w-4" />
              )}
              Continue with GitHub
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleOAuth("twitter")}
              disabled={!!loading}
            >
              {loading === "twitter" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Twitter className="mr-2 h-4 w-4" />
              )}
              Continue with Twitter/X
            </Button>
          </div>

          <div className="relative">
            <Separator />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
              or
            </span>
          </div>

          {/* Email magic link */}
          <form onSubmit={handleEmailSignIn} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <Button type="submit" className="w-full" disabled={!!loading || !email}>
              {loading === "email" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Mail className="mr-2 h-4 w-4" />
              )}
              Send Magic Link
            </Button>
          </form>
        </div>
      )}

      <p className="text-center text-xs text-muted-foreground">
        By signing in, you agree to our{" "}
        <a href="/terms" className="underline hover:text-foreground">
          Terms
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline hover:text-foreground">
          Privacy Policy
        </a>
      </p>
    </motion.div>
  );
}
