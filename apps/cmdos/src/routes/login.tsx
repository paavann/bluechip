import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AlertCircle, ArrowLeft, KeyRound, Mail, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import {
  MEMBERSHIP_LOCK_MESSAGES,
  normalizeEmail,
  type AccessLockReason,
} from "@bluechip/shared/membership";
import { supabase } from "@bluechip/supabase";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { requestLoginOtp } from "@/lib/auth.functions";

const loginSearchSchema = z.object({
  redirect: z.string().optional(),
  reason: z.enum(["paused", "expired"]).optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: loginSearchSchema,
  head: () => ({ meta: [{ title: "Sign in — Bluechip CareerOS™" }] }),
  component: LoginPage,
});

function sanitizeRedirectTarget(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

function LoginPage() {
  const navigate = useNavigate();
  const { redirect, reason } = Route.useSearch();
  const sendOtp = useServerFn(requestLoginOtp);

  const [step, setStep] = useState<"email" | "otp">("email");
  const [emailInput, setEmailInput] = useState("");
  const [confirmedEmail, setConfirmedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec((sec) => (sec <= 1 ? 0 : sec - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  const lockBannerMessage = reason ? MEMBERSHIP_LOCK_MESSAGES[reason as AccessLockReason] : null;

  const onRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);
    const normalized = normalizeEmail(emailInput);
    setEmailInput(normalized);

    setLoading(true);
    try {
      const res = await sendOtp({ data: { email: normalized } });
      if (!res.ok) {
        setInlineError(res.message);
        toast.error(res.message);
        return;
      }
      setConfirmedEmail(res.email);
      setOtpCode("");
      setStep("otp");
      setCooldownSec(60);
      toast.success("6-digit verification code sent to your email.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not request verification code.";
      setInlineError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = otpCode.replace(/\D/g, "");
    if (cleaned.length !== 6) {
      setInlineError("Enter the complete 6-digit verification code.");
      return;
    }

    setInlineError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: confirmedEmail,
        token: cleaned,
        type: "email",
      });
      if (error || !data.session) {
        const msg = error?.message ?? "Invalid or expired verification code.";
        setInlineError(msg);
        toast.error(msg);
        return;
      }
      toast.success("Welcome back, BlueChip Member.");
      navigate({ to: sanitizeRedirectTarget(redirect) as "/" });
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (cooldownSec > 0 || loading || !confirmedEmail) return;
    setInlineError(null);
    setLoading(true);
    try {
      const res = await sendOtp({ data: { email: confirmedEmail } });
      if (!res.ok) {
        setInlineError(res.message);
        toast.error(res.message);
        if (!res.message.toLowerCase().includes("rate")) {
          setStep("email");
        }
        return;
      }
      setCooldownSec(60);
      setOtpCode("");
      toast.success("A new 6-digit code has been sent.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to resend code.";
      setInlineError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={step === "email" ? "Member sign in" : "Enter your 6-digit code"}
      subtitle={
        step === "email"
          ? "Enter your approved member email to receive a one-time login code."
          : `We emailed a 6-digit verification code to ${confirmedEmail}.`
      }
    >
      {lockBannerMessage && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-xs text-foreground flex items-start gap-2.5"
        >
          <ShieldAlert className="size-4 text-gold shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-gold uppercase font-mono tracking-wider text-[10px]">
              {reason === "expired" ? "Membership Renewal Needed" : "Membership Paused"}
            </div>
            <p className="text-muted-foreground leading-relaxed">{lockBannerMessage}</p>
          </div>
        </div>
      )}

      {inlineError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive flex items-start gap-2"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{inlineError}</span>
        </div>
      )}

      {step === "email" ? (
        <form onSubmit={onRequestOtp} className="space-y-4">
          <Field
            label="Member Email"
            type="email"
            value={emailInput}
            onChange={setEmailInput}
            placeholder="you@company.com"
            autoComplete="email"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-brand font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Mail className="size-4" />
            {loading ? "Checking membership…" : "Send 6-digit code"}
          </button>
          <p className="text-[11px] text-muted-foreground text-center pt-1 leading-relaxed">
            Private access only. Approved BlueChip Members sign in passwordlessly and stay signed in
            on this device.
          </p>
        </form>
      ) : (
        <form onSubmit={onVerifyOtp} className="space-y-5">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-2.5">
              6-Digit Passcode
            </span>
            <InputOTP
              maxLength={6}
              value={otpCode}
              onChange={(val) => setOtpCode(val.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              containerClassName="justify-between"
            >
              <InputOTPGroup className="w-full justify-between gap-2">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className="h-12 flex-1 rounded-xl border border-border bg-card text-base font-mono font-bold first:rounded-xl last:rounded-xl"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="w-full py-3 rounded-xl bg-gradient-brand font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <KeyRound className="size-4" />
            {loading ? "Verifying…" : "Verify & Sign in"}
          </button>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setInlineError(null);
                setOtpCode("");
              }}
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <ArrowLeft className="size-3" /> Change email
            </button>
            <button
              type="button"
              onClick={onResend}
              disabled={cooldownSec > 0 || loading}
              className="text-electric font-semibold disabled:text-muted-foreground disabled:cursor-not-allowed"
            >
              {cooldownSec > 0 ? `Resend in ${cooldownSec}s` : "Resend code"}
            </button>
          </div>
        </form>
      )}
    </AuthShell>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex relative overflow-hidden border-r border-border bg-navy-soft/40">
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-electric/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 size-96 rounded-full bg-purple/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-gradient-brand grid place-items-center font-display font-black text-sm">
              C
            </div>
            <div className="font-display font-extrabold tracking-tight">
              Bluechip CareerOS<span className="text-gold">™</span>
            </div>
          </Link>
          <div className="space-y-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-electric">
              Member Access
            </div>
            <h2 className="font-display font-black text-5xl leading-tight tracking-tight">
              Become <span className="text-gradient-brand">impossible to ignore.</span>
            </h2>
            <p className="text-muted-foreground max-w-md">
              The AI-powered transformation OS used by top 4% career operators. Authority. Reach.
              Revenue. Compounded daily.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            <Stat n="12k+" l="Operators" />
            <Stat n="93%" l="Land top role" />
            <Stat n="+38%" l="Avg comp lift" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-electric mb-3">
            // Authentication
          </div>
          <h1 className="font-display font-extrabold text-3xl tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground mt-2 mb-8">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function Stat({ n, l }: { n: string; l: string }) {
  return (
    <div>
      <div className="text-foreground font-display font-bold text-lg">{n}</div>
      <div>{l}</div>
    </div>
  );
}

export function Field({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full px-4 py-3 rounded-xl bg-card border border-border focus:border-electric focus:ring-1 focus:ring-electric outline-none text-sm font-medium transition-colors"
      />
    </label>
  );
}
