import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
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

const inputCls =
  "min-h-12 w-full rounded-md border border-navy/20 bg-white px-4 py-3 text-navy outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/30";

function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setSending(true);
    if (LINKS.FORM_WEBHOOK_URL) {
      try {
        await fetch(LINKS.FORM_WEBHOOK_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, page: window.location.href, timestamp: new Date().toISOString() }),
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
      <section className="navy-luxe text-cream">
        <div className="mx-auto max-w-[800px] px-4 py-20 text-center sm:px-6">
          <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">Let us talk.</h1>
          <p className="mt-6 text-lg text-cream/80">
            Coaching, speaking, collaborations or a quick question. Write to me.
          </p>
        </div>
      </section>

      <section className="bg-pearl">
        <div className="mx-auto grid max-w-[1120px] gap-12 px-4 py-20 sm:px-6 md:grid-cols-2">
          {/* Left: direct channels */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-navy">Reach me directly</h2>
            <div className="mt-6 grid gap-4">
              {LINKS.WHATSAPP_URL && (
                <a
                  href={LINKS.WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center gap-3 btn-gold btn-gold-hover rounded-md px-6 py-3 font-semibold transition-all hover:-translate-y-0.5"
                >
                  <MessageCircle size={20} /> Chat on WhatsApp
                </a>
              )}
              {LINKS.CONTACT_EMAIL && (
                <a
                  href={`mailto:${LINKS.CONTACT_EMAIL}`}
                  className="inline-flex min-h-12 items-center rounded-md border border-navy/25 px-6 py-3 font-medium text-navy transition-all hover:border-gold hover:text-berry"
                >
                  {LINKS.CONTACT_EMAIL}
                </a>
              )}
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center rounded-md border border-navy/25 px-6 py-3 font-medium text-navy transition-all hover:border-gold hover:text-berry"
                >
                  {s.label}
                </a>
              ))}
            </div>
            <p className="mt-8 text-sm leading-relaxed text-navy/60">
              I read every message myself and reply within {LINKS.RESPONSE_TIME}.
            </p>
          </div>

          {/* Right: form */}
          <div className="premium-panel rounded-md p-8">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <h2 className="font-serif text-2xl font-bold text-navy">Thank you.</h2>
                <p className="mt-3 text-navy/75">I will reply within {LINKS.RESPONSE_TIME}.</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="grid gap-5">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-navy">
                    Full name
                  </label>
                  <input id="name" name="name" required className={inputCls} />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy">
                    Email
                  </label>
                  <input id="email" name="email" type="email" required className={inputCls} />
                </div>
                <div>
                  <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-navy">
                    WhatsApp number (optional)
                  </label>
                  <input id="whatsapp" name="whatsapp" type="tel" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="type" className="mb-1.5 block text-sm font-medium text-navy">
                    Enquiry type
                  </label>
                  <select id="type" name="type" required className={inputCls}>
                    <option value="Coaching">Coaching</option>
                    <option value="Speaking">Speaking</option>
                    <option value="Collaboration">Collaboration</option>
                    <option value="Media">Media</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-navy">
                    Message
                  </label>
                  <textarea id="message" name="message" required rows={4} className={inputCls} />
                </div>
                <label className="flex items-start gap-3 text-sm text-navy/75">
                  <input type="checkbox" required className="mt-1 h-4 w-4 accent-gold" />
                  <span>
                    I agree to be contacted about my enquiry.
                    {LINKS.PRIVACY_URL && (
                      <>
                        {" "}
                        See the{" "}
                        <a href={LINKS.PRIVACY_URL} className="text-berry underline">
                          Privacy Policy
                        </a>
                        .
                      </>
                    )}
                  </span>
                </label>
                <Button
                  type="submit"
                  disabled={sending}
                  className="btn-gold btn-gold-hover min-h-12 rounded-md px-6 py-3 font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {sending ? "Sending…" : "Send message"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
