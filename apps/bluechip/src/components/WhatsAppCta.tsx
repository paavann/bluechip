import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useBrowserEnv } from "@/hooks/use-browser-env";

interface WhatsAppCtaProps {
  /** Rotating WhatsApp group invite link. */
  url: string;
  /** Button label, e.g. "Join WhatsApp & Claim eBook". */
  label: string;
  /** Small line under the button, e.g. "Free • Private group • Unsubscribe anytime". */
  note?: string;
  className?: string;
}

/**
 * WhatsApp button that survives the Facebook / Instagram in-app browser:
 * Android visitors are handed to Chrome, iOS visitors get a manual
 * "open in external browser" hint, and everyone gets a copyable plain link.
 */
export function WhatsAppCta({
  url,
  label,
  note,
  className = "mt-8",
}: WhatsAppCtaProps) {
  const { env, escapedToChrome } = useBrowserEnv();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const field = document.createElement("textarea");
      field.value = url;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.top = "-1000px";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      document.body.removeChild(field);
    }
    setCopied(true);
  }

  const showManualHint = !!env && env.isInApp && (env.isIOS || !escapedToChrome);

  return (
    <div className={className}>
      {showManualHint && (
        <div className="mx-auto mb-4 max-w-md rounded-2xl border border-gold/40 bg-emerald-deep/85 px-4 py-3 text-left">
          <p className="text-sm font-semibold text-ivory">
            Having trouble joining?
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Tap the <span className="font-semibold text-ivory">•••</span> or{" "}
            <span className="font-semibold text-ivory">⋯</span> menu in the top right,
            choose &ldquo;Open in external browser,&rdquo; then tap the button below again.
          </p>
        </div>
      )}

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full pill-ivory px-8 py-4 text-base font-bold transition-transform hover:scale-[1.02]"
      >
        <span>{label}</span>
        <span aria-hidden="true" className="text-gold-deep">→</span>
      </a>
      {note && <p className="mt-3 text-xs text-muted-foreground">{note}</p>}

      <div className="mx-auto mt-6 max-w-md rounded-2xl border border-ivory/15 bg-emerald-deep/75 px-4 py-3 text-left">
        <p className="text-xs text-muted-foreground">
          Link not opening? Copy this and paste it in your browser:
        </p>
        <div className="mt-2 flex items-start gap-2">
          <code className="min-w-0 flex-1 break-all font-mono text-xs leading-relaxed text-ivory select-all">
            {url}
          </code>
          <button
            type="button"
            onClick={copyLink}
            aria-label="Copy WhatsApp link"
            className="shrink-0 cursor-pointer rounded-lg border border-ivory/20 p-2 text-muted-foreground transition-colors hover:border-gold/50 hover:text-gold"
          >
            {copied ? (
              <Check className="h-4 w-4 text-gold" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="sr-only">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
        {copied && (
          <p className="mt-2 text-xs text-gold" role="status">
            Copied to clipboard
          </p>
        )}
      </div>
    </div>
  );
}
