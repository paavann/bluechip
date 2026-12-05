import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import {
  ArrowLeft,
  CircleNotch,
  EnvelopeSimple,
  Key,
  Lock,
  ShieldCheck,
  ShieldWarning,
  WarningCircle,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  isValidEmail,
  MEMBERSHIP_LOCK_MESSAGES,
  normalizeEmail,
  type AccessLockReason,
} from "@bluechip/shared/membership";
import { supabase } from "@bluechip/supabase";
import logoImg from "@/assets/logo.jpg";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { requestLoginOtp } from "@/lib/auth.functions";
import { cn } from "@/lib/utils";

const loginSearchSchema = z.object({
  redirect: z.string().optional(),
  reason: z.enum(["paused", "expired"]).optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: loginSearchSchema,
  head: () => ({ meta: [{ title: "Sign in — BlueChip CareerOS™" }] }),
  component: LoginPage,
});

function sanitizeRedirectTarget(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

function validateEmailValue(raw: string): string | null {
  const normalized = normalizeEmail(raw);
  if (!normalized) {
    return "Enter your member email address.";
  }
  if (!isValidEmail(normalized)) {
    return "Enter an email address in the format name@company.com.";
  }
  return null;
}

interface ClickWave {
  id: number;
  x: number;
  y: number;
  size: number;
}

function ActionButton({
  variant = "primary",
  className,
  children,
  onClick,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
}) {
  const [waves, setWaves] = useState<ClickWave[]>([]);
  const nextWaveId = useRef(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && typeof window !== "undefined") {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion) {
        const rect = e.currentTarget.getBoundingClientRect();
        const isKeyboard = e.detail === 0;
        const x = isKeyboard ? rect.width / 2 : e.clientX - rect.left;
        const y = isKeyboard ? rect.height / 2 : e.clientY - rect.top;
        const size = Math.max(rect.width, rect.height) * 2.2;
        const id = ++nextWaveId.current;
        setWaves((prev) => [...prev.slice(-3), { id, x, y, size }]);
      }
    }
    onClick?.(e);
  };

  return (
    <button
      {...props}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "bc-btn-motion cursor-pointer disabled:cursor-not-allowed",
        variant === "primary" ? "bc-btn-gold" : "bc-btn-secondary",
        className,
      )}
    >
      {waves.map((wave) => (
        <span
          key={wave.id}
          aria-hidden="true"
          className="bc-click-wave"
          style={{
            left: wave.x,
            top: wave.y,
            width: wave.size,
            height: wave.size,
          }}
          onAnimationEnd={() => {
            setWaves((prev) => prev.filter((item) => item.id !== wave.id));
          }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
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

  const [emailFieldError, setEmailFieldError] = useState<string | null>(null);
  const [otpFieldError, setOtpFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [cooldownSec, setCooldownSec] = useState(0);

  const emailDirtyRef = useRef(false);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const otpInputRef = useRef<HTMLInputElement>(null);
  const announceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec((sec) => (sec <= 1 ? 0 : sec - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current != null) {
        window.clearTimeout(announceTimerRef.current);
      }
    };
  }, []);

  const announcePolite = (message: string) => {
    if (announceTimerRef.current != null) {
      window.clearTimeout(announceTimerRef.current);
    }
    setLiveAnnouncement("");
    announceTimerRef.current = window.setTimeout(() => {
      setLiveAnnouncement(message);
    }, 150);
  };

  const lockBannerMessage = reason ? MEMBERSHIP_LOCK_MESSAGES[reason as AccessLockReason] : null;

  const handleEmailChange = (nextValue: string) => {
    setEmailInput(nextValue);
    emailDirtyRef.current = true;
    if (serverError) setServerError(null);
    if (emailFieldError && !validateEmailValue(nextValue)) {
      setEmailFieldError(null);
    }
  };

  const handleEmailBlur = () => {
    if (!emailDirtyRef.current) return;
    const err = validateEmailValue(emailInput);
    setEmailFieldError(err);
    if (err) {
      announcePolite(`Member email: ${err}`);
    }
  };

  const handleOtpChange = (nextValue: string) => {
    const digitsOnly = nextValue.replace(/\D/g, "").slice(0, 6);
    setOtpCode(digitsOnly);
    if (serverError) setServerError(null);
    if (otpFieldError && digitsOnly.length === 6) {
      setOtpFieldError(null);
    }
  };

  const switchToEmailStep = () => {
    setStep("email");
    setServerError(null);
    setOtpFieldError(null);
    setOtpCode("");
    window.requestAnimationFrame(() => {
      emailInputRef.current?.focus();
    });
  };

  const onRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const normalized = normalizeEmail(emailInput);
    setEmailInput(normalized);

    const validationError = validateEmailValue(normalized);
    if (validationError) {
      emailDirtyRef.current = true;
      setEmailFieldError(validationError);
      emailInputRef.current?.focus();
      return;
    }

    setEmailFieldError(null);
    setLoading(true);
    try {
      const res = await sendOtp({ data: { email: normalized } });
      if (!res.ok) {
        setServerError(res.message);
        toast.error(res.message);
        return;
      }
      setConfirmedEmail(res.email);
      setOtpCode("");
      setOtpFieldError(null);
      setStep("otp");
      setCooldownSec(60);
      toast.success("6-digit verification code sent to your email.");
      announcePolite(`Verification code sent to ${res.email}. Enter the 6-digit code.`);
      window.requestAnimationFrame(() => {
        otpInputRef.current?.focus();
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not request verification code.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const cleaned = otpCode.replace(/\D/g, "");
    if (cleaned.length !== 6) {
      setOtpFieldError("Enter all 6 digits from your verification email.");
      otpInputRef.current?.focus();
      return;
    }

    setOtpFieldError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: confirmedEmail,
        token: cleaned,
        type: "email",
      });
      if (error || !data.session) {
        const msg = error?.message ?? "Invalid or expired verification code.";
        setServerError(msg);
        toast.error(msg);
        return;
      }
      toast.success("Welcome back, BlueChip Member.");
      navigate({ to: sanitizeRedirectTarget(redirect) as "/" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not verify code. Please try again.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    if (cooldownSec > 0 || loading || !confirmedEmail) return;
    setServerError(null);
    setOtpFieldError(null);
    setLoading(true);
    try {
      const res = await sendOtp({ data: { email: confirmedEmail } });
      if (!res.ok) {
        setServerError(res.message);
        toast.error(res.message);
        if (!res.message.toLowerCase().includes("rate")) {
          setStep("email");
        }
        return;
      }
      setCooldownSec(60);
      setOtpCode("");
      toast.success("A new 6-digit code has been sent.");
      announcePolite("A new 6-digit verification code has been sent.");
      window.requestAnimationFrame(() => {
        otpInputRef.current?.focus();
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to resend code.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const stepNumber = step === "email" ? 1 : 2;

  return (
    <AuthShell
      step={stepNumber}
      title={step === "email" ? "Member sign in" : "Enter verification code"}
      subtitle={
        step === "email"
          ? "Enter your approved member email to receive a one-time 6-digit sign-in code."
          : "Check your inbox and enter the 6-digit passcode below."
      }
    >
      <div aria-live="polite" className="visually-hidden">
        {liveAnnouncement}
      </div>

      {lockBannerMessage && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-gold/45 bg-gold/10 px-4 py-3 text-xs flex items-start gap-3"
        >
          <ShieldWarning
            weight="fill"
            className="size-4 text-gold shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <div className="font-semibold text-gold uppercase tracking-[0.16em] text-[11px]">
              {reason === "expired" ? "Membership Renewal Needed" : "Membership Paused"}
            </div>
            <p className="text-foreground/90 leading-relaxed">{lockBannerMessage}</p>
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-destructive/55 bg-destructive/12 px-3.5 py-2.5 text-xs text-[#fca5a5] flex items-start gap-2.5"
        >
          <WarningCircle
            weight="fill"
            className="size-4 text-destructive shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span className="leading-relaxed">{serverError}</span>
        </div>
      )}

      {step === "email" ? (
        <form method="POST" onSubmit={onRequestOtp} noValidate className="space-y-5">
          <Field
            ref={emailInputRef}
            id="email"
            name="email"
            label="Member email"
            hint="Use the email address registered with your BlueChip membership."
            error={emailFieldError}
            type="email"
            inputMode="email"
            value={emailInput}
            onChange={handleEmailChange}
            onBlur={handleEmailBlur}
            placeholder="name@company.com"
            autoComplete="username"
            enterKeyHint="send"
            required
          />

          <ActionButton
            type="submit"
            disabled={loading}
            className="w-full rounded-lg px-4 py-2.5 text-sm font-black inline-flex items-center justify-center disabled:opacity-60"
          >
            {loading ? (
              <CircleNotch weight="fill" className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <EnvelopeSimple weight="fill" className="size-4" aria-hidden="true" />
            )}
            <span>{loading ? "Checking membership…" : "Send verification code"}</span>
          </ActionButton>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="rounded-lg border border-border bg-surface-elevated/75 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Code sent to
              </div>
              <div className="text-sm font-medium text-foreground truncate">{confirmedEmail}</div>
            </div>
            <ActionButton
              type="button"
              variant="secondary"
              onClick={switchToEmailStep}
              disabled={loading}
              className="shrink-0 min-h-9 px-2.5 py-1.5 rounded-md border border-border bg-card hover:border-gold/50 hover:text-gold text-xs font-medium text-muted-foreground disabled:opacity-50"
            >
              Change
            </ActionButton>
          </div>

          <form method="POST" onSubmit={onVerifyOtp} noValidate className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="otp-code" className="block text-sm font-medium text-foreground">
                6-digit passcode{" "}
                <span aria-hidden="true" className="text-gold">
                  *
                </span>
              </label>
              <p id="otp-hint" className="text-xs text-muted-foreground">
                Enter or paste the 6-digit code from your email.
              </p>

              <InputOTP
                ref={otpInputRef}
                id="otp-code"
                name="otp"
                maxLength={6}
                value={otpCode}
                onChange={handleOtpChange}
                inputMode="numeric"
                pattern={REGEXP_ONLY_DIGITS}
                pasteTransformer={(pasted) => pasted.replace(/\D/g, "")}
                autoComplete="one-time-code"
                enterKeyHint="done"
                required
                aria-invalid={otpFieldError ? "true" : "false"}
                aria-describedby={otpFieldError ? "otp-hint otp-error" : "otp-hint"}
                containerClassName="w-full pt-0.5"
              >
                <InputOTPGroup className="w-full justify-between gap-2">
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      data-invalid={otpFieldError ? "true" : undefined}
                      className="bc-otp-slot h-auto min-h-12 w-auto flex-1 py-2 rounded-lg border border-border-control data-[active=true]:border-gold data-[invalid=true]:border-destructive text-lg font-semibold first:rounded-lg last:rounded-lg ring-0"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>

              {otpFieldError && (
                <div
                  id="otp-error"
                  className="flex items-start gap-1.5 text-xs text-[#fca5a5] pt-0.5"
                >
                  <WarningCircle
                    weight="fill"
                    className="size-3.5 shrink-0 text-destructive mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{otpFieldError}</span>
                </div>
              )}
            </div>

            <ActionButton
              type="submit"
              disabled={loading}
              className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold inline-flex items-center justify-center disabled:opacity-60"
            >
              {loading ? (
                <CircleNotch weight="fill" className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Key weight="fill" className="size-4" aria-hidden="true" />
              )}
              <span>{loading ? "Verifying…" : "Verify & sign in"}</span>
            </ActionButton>

            <div className="flex items-center justify-between gap-3 pt-1">
              <ActionButton
                type="button"
                variant="secondary"
                onClick={switchToEmailStep}
                disabled={loading}
                className="min-h-11 px-2.5 -ml-2.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-surface-elevated/60 inline-flex items-center disabled:opacity-50"
              >
                <ArrowLeft weight="fill" className="size-3.5" aria-hidden="true" />
                <span>Back to email</span>
              </ActionButton>

              <ActionButton
                type="button"
                variant="secondary"
                onClick={onResend}
                disabled={cooldownSec > 0 || loading}
                className="min-h-11 px-2.5 -mr-2.5 rounded-md text-xs font-semibold tabular-nums text-gold hover:text-[#eebc4a] hover:bg-gold/10 disabled:text-muted-foreground"
              >
                {cooldownSec > 0 ? `Resend in ${cooldownSec}s` : "Resend code"}
              </ActionButton>
            </div>
          </form>
        </div>
      )}
    </AuthShell>
  );
}

export function AuthShell({
  step = 1,
  title,
  subtitle,
  children,
}: {
  step?: 1 | 2;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bc-theme min-h-dvh flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-8">
      <div className="w-full max-w-[27.5rem] mx-auto flex-1 flex flex-col justify-center">
        <header className="flex items-center justify-between gap-4 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="size-10 shrink-0 rounded-lg border border-gold/45 bg-white overflow-hidden relative shadow-sm"
            >
              <img
                src={logoImg}
                alt=""
                className="pointer-events-none select-none absolute left-1/2 top-[-24%] w-[166%] max-w-none -translate-x-1/2 [clip-path:inset(0_0_33%_0)]"
              />
            </div>
            <div className="min-w-0">
              <div className="font-display text-lg font-semibold tracking-tight text-foreground leading-tight truncate">
                BlueChip CareerOS
                <span className="font-sans text-[10px] font-medium text-gold/85 align-top ml-0.5">
                  ™
                </span>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/90 mt-0.5">
                Member Portal
              </div>
            </div>
          </div>
        </header>

        <main>
          <section className="bc-card rounded-xl overflow-hidden">
            <div className="px-6 py-3.5 border-b border-border bg-surface-elevated/55 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center rounded-sm border border-royal/40 bg-royal/18 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-royal-text">
                  Step {step} of 2
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {step === 1 ? "Email verification" : "One-time passcode"}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span
                  className={`h-1 w-6 rounded-full transition-colors ${
                    step === 1 ? "bg-gold" : "bg-royal"
                  }`}
                />
                <span
                  className={`h-1 w-6 rounded-full transition-colors ${
                    step === 2 ? "bg-gold" : "bg-muted"
                  }`}
                />
              </div>
            </div>

            <div className="p-6 sm:p-7">
              <div className="mb-5">
                <h1 className="font-display text-[1.625rem] sm:text-[1.75rem] font-semibold leading-[1.2] tracking-[-0.015em] text-foreground [text-wrap:balance]">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                  {subtitle}
                </p>
              </div>

              {children}
            </div>

            <div className="px-6 py-4 border-t border-border bg-[#061628] space-y-2 text-xs text-muted-foreground">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  weight="fill"
                  className="size-3.5 text-gold shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="leading-snug">
                  Passwordless verification — stays signed in on this device.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Lock
                  weight="fill"
                  className="size-3.5 text-royal-text shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="leading-snug">
                  Access is restricted to active allowlisted BlueChip members.
                </span>
              </div>
            </div>
          </section>
        </main>
      </div>

      <footer className="w-full max-w-[27.5rem] mx-auto pt-5 text-center text-xs text-muted-foreground space-y-1">
        <p>BlueChip Circle · CareerOS™</p>
        <p>Need account activation or access help? Contact your program administrator.</p>
      </footer>
    </div>
  );
}

export interface FieldProps {
  id?: string;
  name?: string;
  label: string;
  hint?: string;
  error?: string | null;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  autoComplete?: string;
  enterKeyHint?: React.InputHTMLAttributes<HTMLInputElement>["enterKeyHint"];
  required?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

export function Field({
  id = "field-input",
  name,
  label,
  hint,
  error,
  type = "text",
  inputMode,
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  enterKeyHint,
  required,
  ref,
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  const isIdentifier = type === "email" || autoComplete === "username";

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
        {required && (
          <span aria-hidden="true" className="text-gold ml-1">
            *
          </span>
        )}
      </label>

      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground leading-snug">
          {hint}
        </p>
      )}

      <input
        ref={ref}
        id={id}
        name={name ?? id}
        type={type}
        inputMode={inputMode}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        enterKeyHint={enterKeyHint}
        spellCheck={isIdentifier ? false : undefined}
        autoCorrect={isIdentifier ? "off" : undefined}
        autoCapitalize={isIdentifier ? "none" : undefined}
        required={required}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className="bc-input mt-2 w-full rounded-lg px-3.5 py-2.5"
      />

      {error && (
        <div id={errorId} className="flex items-start gap-1.5 text-xs text-[#fca5a5] pt-0.5">
          <WarningCircle
            weight="fill"
            className="size-3.5 shrink-0 text-destructive mt-0.5"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
