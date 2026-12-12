import { BlueChipLogo, FlankedEyebrow, LetterTile } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { ArrowRight, Diamond } from "lucide-react";
import { settings } from "@/content";
import { DIAMOND_CTA_LABEL } from "./actions";
import { VoucherCtaLink } from "./VoucherCtaLink";

export function FinalInviteSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-5xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl emerald-card-elevated p-10 sm:p-14 md:p-16 text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-80 -translate-x-1/2 rounded-full opacity-35 blur-3xl"
            style={{
              background: "radial-gradient(circle, oklch(0.76 0.125 68 / 32%), transparent 70%)",
            }}
          />

          <div className="relative">
            <FlankedEyebrow>Diamond Elite</FlankedEyebrow>

            <div className="mt-6 flex items-center justify-center gap-2.5" aria-hidden="true">
              {["A", "P", "E", "X"].map((letter) => (
                <LetterTile key={letter} letter={letter} size="sm" />
              ))}
            </div>

            <h2 className="mt-7 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
              Your experience is strong.
              <br />
              <span className="gradient-gold-text italic font-semibold">
                Make it impossible to overlook.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
              The cost of waiting another six months on an outdated playbook compounds quietly.
              Showcase vouchers are allocated per live cohort — claim yours while this cycle&apos;s
              seats remain open.
            </p>

            <div className="mt-8 flex justify-center">
              <VoucherCtaLink className="group inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full pill-ivory px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.02]">
                <Diamond className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                <span>{DIAMOND_CTA_LABEL}</span>
                <ArrowRight
                  className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </VoucherCtaLink>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">{settings.voucherNote}</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function DiamondFooter() {
  const links = [
    ["Privacy Policy", settings.privacyUrl],
    ["Terms", settings.termsUrl],
    ["Refund Policy", settings.refundUrl],
  ].filter(([, url]) => Boolean(url));

  return (
    <footer className="relative border-t border-ivory/12 bg-emerald-deep/65 py-14 text-sm text-muted-foreground">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <BlueChipLogo subtitle="BlueChip Circle" />
          {(links.length > 0 || settings.contactEmail) && (
            <nav className="flex flex-wrap gap-6" aria-label="Legal and contact">
              {links.map(([name, url]) => (
                <a href={url} key={name} className="transition-colors hover:text-gold">
                  {name}
                </a>
              ))}
              {settings.contactEmail && (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="transition-colors hover:text-gold"
                >
                  {settings.contactEmail}
                </a>
              )}
            </nav>
          )}
        </div>

        <p className="mt-8 border-t border-ivory/10 pt-6 text-xs leading-relaxed text-muted-foreground">
          Results shown are individual outcomes from BlueChip Circle members. They are not typical
          and are not a guarantee. Outcomes depend on your effort, profile, experience and market
          conditions. BlueChip Diamond Elite is career coaching, tools and community. It is not a
          placement or recruitment service. This site is not part of Facebook or Meta Platforms,
          Inc. and is not endorsed by Facebook or Meta in any way. © BlueChip Circle.
        </p>
      </div>
    </footer>
  );
}
