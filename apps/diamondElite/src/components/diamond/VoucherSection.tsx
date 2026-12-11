import { FlankedEyebrow } from "@bluechip/ui";
import { AlertCircle, ArrowRight, Check, Loader2 } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { engines, settings, stages } from "@/content";

type FieldErrors = Partial<Record<string, string>>;

function VoucherForm({ headingId }: { headingId: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const successRef = useRef<HTMLHeadingElement>(null);
  const idPrefix = useId();

  const clearError = (name: string) => {
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    if (submitError) setSubmitError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const nextErrors: FieldErrors = {};

    const requiredText: Array<[string, string]> = [
      ["full_name", "Enter your full name."],
      ["email", "Enter a valid email address."],
      ["whatsapp", "Enter your WhatsApp number."],
      ["outcome", "Describe your 12-month career or income outcome."],
      ["stage", "Select the stage you are in right now."],
      ["obstacle", "Select your biggest obstacle."],
      ["tried", "Tell us what you have already tried."],
      ["commitment", "Select your commitment level."],
      ["why_now", "Tell us why Diamond could be the right next step now."],
    ];

    for (const [name, message] of requiredText) {
      const value = String(data.get(name) ?? "").trim();
      if (!value) {
        nextErrors[name] = message;
      } else if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        nextErrors[name] = "Enter a valid email address.";
      }
    }

    if (!data.get("consent")) {
      nextErrors.consent = "Confirm consent to receive Showcase details.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey) {
        document.getElementById(`${idPrefix}-${firstKey}`)?.focus();
      }
      return;
    }

    const params = new URLSearchParams(window.location.search);
    ["src", "utm_source", "utm_medium", "utm_campaign"].forEach((key) =>
      data.append(key, params.get(key) ?? ""),
    );
    data.append("page_url", window.location.href);
    data.append("timestamp", new Date().toISOString());

    setSubmitting(true);
    setSubmitError("");
    try {
      if (settings.formWebhookUrl) {
        await fetch(settings.formWebhookUrl, { method: "POST", mode: "no-cors", body: data });
      }
      window.fbq?.("track", "Lead");
      setSubmitted(true);
      queueMicrotask(() => successRef.current?.focus({ preventScroll: true }));
    } catch {
      setSubmitError("We could not submit your request right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const nextSteps = [
      "Join the group.",
      "Write down the one outcome you refuse to postpone for another year.",
      "Keep 75 minutes distraction-free and bring your 12-month goal.",
    ];

    return (
      <div
        role="status"
        aria-live="polite"
        className="mt-10 rounded-3xl emerald-card-elevated p-8 sm:p-10 text-center"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full pill-ivory">
          <Check className="h-6 w-6 text-ivory-foreground" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Application received
        </p>
        <h3
          ref={successRef}
          tabIndex={-1}
          className="mt-2 font-display text-3xl font-bold text-ivory outline-none"
        >
          Your voucher request is in.
        </h3>
        {(settings.showcaseDate || settings.showcaseTime) && (
          <div className="mt-4 inline-flex flex-col rounded-2xl border border-gold/25 bg-emerald-deep/75 px-5 py-3 font-display text-lg text-gold">
            <span>{settings.showcaseDate}</span>
            {settings.showcaseTime && (
              <span className="text-sm text-ivory/90">{settings.showcaseTime}</span>
            )}
          </div>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {settings.zoomUrl && (
            <a
              className="inline-flex min-h-12 items-center rounded-full pill-ivory px-6 py-3 text-sm font-bold"
              href={settings.zoomUrl}
            >
              Join the Zoom
            </a>
          )}
          {settings.showcaseWhatsappGroupUrl && (
            <a
              className="inline-flex min-h-12 items-center rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold"
              href={settings.showcaseWhatsappGroupUrl}
            >
              Join the WhatsApp group
            </a>
          )}
        </div>
        <ol className="mt-8 grid gap-4 text-left sm:grid-cols-3">
          {nextSteps.map((stepText, idx) => (
            <li
              key={stepText}
              className="rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-4 text-sm text-soft"
            >
              <span className="block font-slab text-sm font-bold text-gold">0{idx + 1}</span>
              <span className="mt-1 block">{stepText}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <form
      aria-labelledby={headingId}
      noValidate
      className="relative mt-10 overflow-hidden rounded-3xl emerald-card-elevated p-6 sm:p-10 space-y-5"
      onSubmit={submit}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-gold/12 blur-3xl"
      />

      <div className="relative grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label
            htmlFor={`${idPrefix}-full_name`}
            className="text-xs font-semibold uppercase tracking-wider text-soft"
          >
            Full name <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-full_name`}
            className="diamond-input"
            name="full_name"
            required
            autoComplete="name"
            aria-invalid={errors.full_name ? "true" : undefined}
            aria-describedby={errors.full_name ? `${idPrefix}-full_name-err` : undefined}
            onChange={() => clearError("full_name")}
          />
          {errors.full_name && (
            <p
              id={`${idPrefix}-full_name-err`}
              className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.full_name}</span>
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <label
            htmlFor={`${idPrefix}-email`}
            className="text-xs font-semibold uppercase tracking-wider text-soft"
          >
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            className="diamond-input"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? `${idPrefix}-email-err` : undefined}
            onChange={() => clearError("email")}
          />
          {errors.email && (
            <p
              id={`${idPrefix}-email-err`}
              className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>
      </div>

      <div className="relative grid gap-2">
        <label
          htmlFor={`${idPrefix}-whatsapp`}
          className="text-xs font-semibold uppercase tracking-wider text-soft"
        >
          WhatsApp number <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${idPrefix}-whatsapp`}
          className="diamond-input"
          name="whatsapp"
          type="tel"
          required
          autoComplete="tel"
          inputMode="tel"
          aria-invalid={errors.whatsapp ? "true" : undefined}
          aria-describedby={errors.whatsapp ? `${idPrefix}-whatsapp-err` : undefined}
          onChange={() => clearError("whatsapp")}
        />
        {errors.whatsapp && (
          <p
            id={`${idPrefix}-whatsapp-err`}
            className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.whatsapp}</span>
          </p>
        )}
      </div>

      <div className="relative grid gap-2">
        <label
          htmlFor={`${idPrefix}-outcome`}
          className="text-xs font-semibold uppercase tracking-wider text-soft"
        >
          What is the number one career or income outcome you want in the next 12 months?{" "}
          <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${idPrefix}-outcome`}
          className="diamond-input min-h-24"
          name="outcome"
          required
          rows={3}
          aria-invalid={errors.outcome ? "true" : undefined}
          aria-describedby={errors.outcome ? `${idPrefix}-outcome-err` : undefined}
          onChange={() => clearError("outcome")}
        />
        {errors.outcome && (
          <p
            id={`${idPrefix}-outcome-err`}
            className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.outcome}</span>
          </p>
        )}
      </div>

      <div className="relative grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label
            htmlFor={`${idPrefix}-stage`}
            className="text-xs font-semibold uppercase tracking-wider text-soft"
          >
            Which stage are you in right now? <span aria-hidden="true">*</span>
          </label>
          <select
            id={`${idPrefix}-stage`}
            className="diamond-input diamond-select"
            name="stage"
            required
            defaultValue=""
            aria-invalid={errors.stage ? "true" : undefined}
            aria-describedby={errors.stage ? `${idPrefix}-stage-err` : undefined}
            onChange={() => clearError("stage")}
          >
            <option value="" disabled>
              Select your stage
            </option>
            {stages.map((stage) => (
              <option key={stage.name} value={stage.name}>
                {stage.name} ({stage.label})
              </option>
            ))}
          </select>
          {errors.stage && (
            <p
              id={`${idPrefix}-stage-err`}
              className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.stage}</span>
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <label
            htmlFor={`${idPrefix}-obstacle`}
            className="text-xs font-semibold uppercase tracking-wider text-soft"
          >
            What is the biggest obstacle stopping you? <span aria-hidden="true">*</span>
          </label>
          <select
            id={`${idPrefix}-obstacle`}
            className="diamond-input diamond-select"
            name="obstacle"
            required
            defaultValue=""
            aria-invalid={errors.obstacle ? "true" : undefined}
            aria-describedby={errors.obstacle ? `${idPrefix}-obstacle-err` : undefined}
            onChange={() => clearError("obstacle")}
          >
            <option value="" disabled>
              Select an obstacle
            </option>
            {engines.map((entry) => (
              <option key={entry[0]}>{entry[0]}</option>
            ))}
            <option>Other</option>
          </select>
          {errors.obstacle && (
            <p
              id={`${idPrefix}-obstacle-err`}
              className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.obstacle}</span>
            </p>
          )}
        </div>
      </div>

      <div className="relative grid gap-2">
        <label
          htmlFor={`${idPrefix}-tried`}
          className="text-xs font-semibold uppercase tracking-wider text-soft"
        >
          What have you already tried? <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${idPrefix}-tried`}
          className="diamond-input min-h-24"
          name="tried"
          required
          rows={3}
          aria-invalid={errors.tried ? "true" : undefined}
          aria-describedby={errors.tried ? `${idPrefix}-tried-err` : undefined}
          onChange={() => clearError("tried")}
        />
        {errors.tried && (
          <p
            id={`${idPrefix}-tried-err`}
            className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.tried}</span>
          </p>
        )}
      </div>

      <div className="relative grid gap-2">
        <label
          htmlFor={`${idPrefix}-commitment`}
          className="text-xs font-semibold uppercase tracking-wider text-soft"
        >
          How committed are you to implementing over the next 12 months?{" "}
          <span aria-hidden="true">*</span>
        </label>
        <select
          id={`${idPrefix}-commitment`}
          className="diamond-input diamond-select"
          name="commitment"
          required
          defaultValue=""
          aria-invalid={errors.commitment ? "true" : undefined}
          aria-describedby={errors.commitment ? `${idPrefix}-commitment-err` : undefined}
          onChange={() => clearError("commitment")}
        >
          <option value="" disabled>
            Select your commitment
          </option>
          {["Fully committed", "Very committed", "Somewhat committed", "Still exploring"].map(
            (level) => (
              <option key={level}>{level}</option>
            ),
          )}
        </select>
        {errors.commitment && (
          <p
            id={`${idPrefix}-commitment-err`}
            className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.commitment}</span>
          </p>
        )}
      </div>

      <div className="relative grid gap-2">
        <label
          htmlFor={`${idPrefix}-why_now`}
          className="text-xs font-semibold uppercase tracking-wider text-soft"
        >
          Why do you believe Diamond could be the right next step now?{" "}
          <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${idPrefix}-why_now`}
          className="diamond-input min-h-24"
          name="why_now"
          required
          rows={3}
          aria-invalid={errors.why_now ? "true" : undefined}
          aria-describedby={errors.why_now ? `${idPrefix}-why_now-err` : undefined}
          onChange={() => clearError("why_now")}
        />
        {errors.why_now && (
          <p
            id={`${idPrefix}-why_now-err`}
            className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.why_now}</span>
          </p>
        )}
      </div>

      <div className="relative grid gap-2 pt-1">
        <div className="flex items-start gap-3">
          <input
            id={`${idPrefix}-consent`}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[var(--gold)]"
            name="consent"
            type="checkbox"
            required
            aria-invalid={errors.consent ? "true" : undefined}
            aria-describedby={errors.consent ? `${idPrefix}-consent-err` : undefined}
            onChange={() => clearError("consent")}
          />
          <label
            htmlFor={`${idPrefix}-consent`}
            className="cursor-pointer text-sm leading-relaxed text-soft"
          >
            I agree to receive Showcase details by WhatsApp and email.
            {settings.privacyUrl && (
              <>
                {" "}
                Read the{" "}
                <a className="text-gold underline" href={settings.privacyUrl}>
                  Privacy Policy
                </a>
                .
              </>
            )}
          </label>
        </div>
        {errors.consent && (
          <p
            id={`${idPrefix}-consent-err`}
            className="flex items-center gap-1.5 text-xs text-[color:var(--danger)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.consent}</span>
          </p>
        )}
      </div>

      {submitError && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-xl border border-danger/35 bg-emerald-deep px-4 py-3 text-xs text-[color:var(--danger)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="group relative inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full pill-ivory px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-65"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-ivory-foreground" aria-hidden="true" />
            <span>Submitting your request…</span>
          </>
        ) : (
          <>
            <span>CLAIM YOUR DIAMOND VOUCHER</span>
            <ArrowRight
              className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </>
        )}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        No pressure. Join the Showcase live and decide after you see the full picture.
      </p>
    </form>
  );
}

export function VoucherSection() {
  const headingId = useId();
  return (
    <section id="voucher" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-3xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <FlankedEyebrow>Your Invitation</FlankedEyebrow>
          <h2
            id={headingId}
            className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory"
          >
            Ready to build your next{" "}
            <span className="gradient-gold-text italic font-semibold">
              career + income chapter faster?
            </span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            Claim your BlueChip Diamond voucher and see if you qualify for the next Diamond Elite
            Showcase.
          </p>
        </div>
        <VoucherForm headingId={headingId} />
      </div>
    </section>
  );
}
