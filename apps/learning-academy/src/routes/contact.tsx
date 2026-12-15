import { SectionHeader } from "@bluechip/ui";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Mail, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Layout } from "@/components/Layout";
import { LINKS } from "@/content";

export const Route = createFileRoute("/contact")({
  component: Contact,
  head: () => ({
    meta: [
      { title: "Contact | Deepa Rajan — AI Career Strategist & Coach" },
      {
        name: "description",
        content:
          "Coaching, speaking, collaborations or a quick question. Write to Deepa Rajan, India's Recruiter-Turned-AI Career Strategist.",
      },
      { property: "og:title", content: "Contact | Deepa Rajan" },
      {
        property: "og:description",
        content: "Coaching, speaking, collaborations or a quick question. Write to Deepa Rajan.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/contact" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
});

type FieldErrors = Partial<Record<"name" | "email" | "message" | "consent", string>>;

function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  function validateField(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) {
    const field = el.name as keyof FieldErrors;
    if (
      !field ||
      (field !== "name" && field !== "email" && field !== "message" && field !== "consent")
    ) {
      return;
    }
    const valid = el.validity.valid;
    setErrors((prev) => {
      if (valid) {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      }
      const message =
        field === "email"
          ? "Enter a valid email address (e.g. you@example.com)."
          : field === "consent"
            ? "Please confirm that you agree to be contacted about your enquiry."
            : "This field is required.";
      return { ...prev, [field]: message };
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      for (const control of Array.from(form.elements)) {
        if (
          control instanceof HTMLInputElement ||
          control instanceof HTMLTextAreaElement ||
          control instanceof HTMLSelectElement
        ) {
          validateField(control);
        }
      }
      firstInvalid?.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    setSending(true);
    if (LINKS.FORM_WEBHOOK_URL) {
      try {
        await fetch(LINKS.FORM_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...data,
            page: window.location.href,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch {
        // Still show success; the webhook is best-effort.
      }
    }
    setSending(false);
    setSent(true);
  }

  const socials = [
    { url: LINKS.LINKEDIN_URL, label: "LinkedIn" },
    { url: LINKS.INSTAGRAM_URL, label: "Instagram" },
    { url: LINKS.YOUTUBE_URL, label: "YouTube" },
  ].filter((s) => s.url);

  return (
    <Layout>
      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--gradient-hero)" }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 stage-vignette" />

        <div className="container relative mx-auto max-w-4xl px-6">
          <SectionHeader
            as="h1"
            eyebrow="Contact"
            title="Let us"
            emphasis="talk."
            subtitle="Coaching, speaking, collaborations or a quick question. Write to me."
          />
        </div>
      </section>

      <section className="relative pb-24 pt-8">
        <div className="container mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[0.85fr_1.15fr]">
          {/* Left: direct channels */}
          <div className="flex flex-col justify-between rounded-3xl emerald-card p-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                Direct Channels
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-ivory">Reach me directly</h2>

              <div className="mt-6 grid gap-3.5">
                {LINKS.WHATSAPP_URL && (
                  <a
                    href={LINKS.WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full pill-ivory px-6 py-3 text-sm font-bold transition-transform hover:scale-[1.02]"
                  >
                    <MessageCircle size={18} className="text-ivory-foreground" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
                {LINKS.CONTACT_EMAIL && (
                  <a
                    href={`mailto:${LINKS.CONTACT_EMAIL}`}
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
                  >
                    <Mail size={16} className="text-gold" aria-hidden="true" />
                    <span>{LINKS.CONTACT_EMAIL}</span>
                  </a>
                )}
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center justify-between rounded-full pill-emerald-outline px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
                  >
                    <span>{s.label}</span>
                    <ArrowRight className="h-4 w-4 text-gold" aria-hidden="true" />
                  </a>
                ))}
                {!LINKS.WHATSAPP_URL && !LINKS.CONTACT_EMAIL && socials.length === 0 && (
                  <div className="rounded-2xl border border-ivory/12 bg-emerald-deep/70 p-5 text-sm leading-relaxed text-soft">
                    Use the enquiry form alongside this panel for coaching, speaking invitations, or
                    program questions.
                  </div>
                )}
              </div>
            </div>

            <p className="mt-8 border-t border-ivory/10 pt-5 text-sm leading-relaxed text-muted-foreground">
              I read every message myself and reply within {LINKS.RESPONSE_TIME}.
            </p>
          </div>

          {/* Right: form */}
          <div className="rounded-3xl emerald-card-elevated p-8 sm:p-10">
            {sent ? (
              <div
                role="status"
                aria-live="polite"
                className="flex h-full min-h-[320px] flex-col items-center justify-center text-center"
              >
                <div className="amber-tile flex h-14 w-14 items-center justify-center rounded-2xl">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="mt-5 font-display text-3xl font-bold text-ivory">Thank you.</h2>
                <p className="mt-3 max-w-sm text-sm sm:text-base text-muted-foreground">
                  I will reply within {LINKS.RESPONSE_TIME}.
                </p>
              </div>
            ) : (
              <form method="post" noValidate onSubmit={onSubmit} className="grid gap-5">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ivory">
                    Full name{" "}
                    <span aria-hidden="true" className="text-gold">
                      *
                    </span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    aria-invalid={errors.name ? "true" : "false"}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    onBlur={(e) => validateField(e.currentTarget)}
                    onInput={(e) => {
                      if (errors.name) validateField(e.currentTarget);
                    }}
                    className="brand-input"
                  />
                  {errors.name && (
                    <p id="name-error" className="mt-1.5 text-xs font-medium text-danger">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ivory">
                    Email{" "}
                    <span aria-hidden="true" className="text-gold">
                      *
                    </span>
                  </label>
                  <p id="email-hint" className="mb-1.5 text-xs text-muted-foreground">
                    Format: you@example.com
                  </p>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    aria-invalid={errors.email ? "true" : "false"}
                    aria-describedby={errors.email ? "email-hint email-error" : "email-hint"}
                    onBlur={(e) => validateField(e.currentTarget)}
                    onInput={(e) => {
                      if (errors.email) validateField(e.currentTarget);
                    }}
                    className="brand-input"
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-1.5 text-xs font-medium text-danger">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-ivory">
                    WhatsApp number (optional)
                  </label>
                  <input
                    id="whatsapp"
                    name="whatsapp"
                    type="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    className="brand-input"
                  />
                </div>

                <div>
                  <label htmlFor="type" className="mb-1.5 block text-sm font-medium text-ivory">
                    Enquiry type{" "}
                    <span aria-hidden="true" className="text-gold">
                      *
                    </span>
                  </label>
                  <select id="type" name="type" required className="brand-input">
                    <option value="Coaching">Coaching</option>
                    <option value="Speaking">Speaking</option>
                    <option value="Collaboration">Collaboration</option>
                    <option value="Media">Media</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-ivory">
                    Message{" "}
                    <span aria-hidden="true" className="text-gold">
                      *
                    </span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    aria-invalid={errors.message ? "true" : "false"}
                    aria-describedby={errors.message ? "message-error" : undefined}
                    onBlur={(e) => validateField(e.currentTarget)}
                    onInput={(e) => {
                      if (errors.message) validateField(e.currentTarget);
                    }}
                    className="brand-input"
                  />
                  {errors.message && (
                    <p id="message-error" className="mt-1.5 text-xs font-medium text-danger">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-start gap-3">
                    <input
                      id="consent"
                      name="consent"
                      type="checkbox"
                      required
                      aria-invalid={errors.consent ? "true" : "false"}
                      aria-describedby={errors.consent ? "consent-error" : undefined}
                      onChange={(e) => validateField(e.currentTarget)}
                      className="mt-1 h-4 w-4 shrink-0 accent-gold"
                    />
                    <label htmlFor="consent" className="text-sm text-soft">
                      I agree to be contacted about my enquiry.
                      {LINKS.PRIVACY_URL && (
                        <>
                          {" "}
                          See the{" "}
                          <a href={LINKS.PRIVACY_URL} className="text-gold underline">
                            Privacy Policy
                          </a>
                          .
                        </>
                      )}
                    </label>
                  </div>
                  {errors.consent && (
                    <p id="consent-error" className="mt-1.5 text-xs font-medium text-danger">
                      {errors.consent}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="mt-1 inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full pill-ivory px-6 py-3 text-sm font-bold transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>{sending ? "Sending…" : "Send message"}</span>
                  <ArrowRight className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
