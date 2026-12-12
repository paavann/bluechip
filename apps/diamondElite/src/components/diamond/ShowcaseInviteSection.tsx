import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { ArrowRight, Calendar, Clock, Diamond, Users } from "lucide-react";
import { settings } from "@/content";
import { DIAMOND_CTA_LABEL } from "./actions";
import { VoucherCtaLink } from "./VoucherCtaLink";

export function ShowcaseInviteSection() {
  const scheduleValue =
    [settings.showcaseDate, settings.showcaseTime].filter(Boolean).join(" · ") ||
    "Upcoming Live Cohort · Slot Shared Upon Confirmation";
  const seatValue = settings.seatCount
    ? `${settings.seatCount} Showcase seats left`
    : "Capped Cohort · Confirmed in Order Received";

  const details = [
    { icon: Calendar, label: "Next Session", value: scheduleValue },
    { icon: Clock, label: "Orientation Format", value: "75-Min Live Showcase" },
    { icon: Users, label: "Seat Allocation", value: seatValue },
  ];

  return (
    <section id="showcase" aria-labelledby="showcase-heading" className="relative py-8 sm:py-12">
      <div className="container mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5 }}
          className="emerald-card-elevated rounded-3xl border border-gold/30 p-6 sm:p-8 lg:p-10"
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <FlankedEyebrow className="justify-start">Immediate Action</FlankedEyebrow>
              <h2
                id="showcase-heading"
                className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-ivory"
              >
                Confirm your seat before the{" "}
                <span className="gradient-gold-text italic font-semibold">
                  next Showcase cohort closes.
                </span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-muted-foreground">
                Each live orientation stays deliberately small so experienced professionals can map
                their current career stage and AI leverage plan directly. Once cohort seats fill,
                new vouchers roll to the next scheduled briefing.
              </p>

              <dl className="mt-6 grid gap-3 sm:grid-cols-3">
                {details.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-ivory/12 bg-emerald-deep/75 px-4 py-3.5"
                  >
                    <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </dt>
                    <dd className="mt-1.5 text-sm font-medium leading-snug text-ivory">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col items-start justify-center rounded-2xl border border-gold/25 bg-emerald-deep/85 p-6 lg:items-center lg:text-center">
              <p className="font-slab text-xs font-bold uppercase tracking-[0.18em] text-gold">
                Complimentary by Voucher
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-ivory">
                Ready to see if Diamond fits your next chapter?
              </p>
              <div className="mt-5 w-full sm:w-auto">
                <VoucherCtaLink className="group inline-flex min-h-12 w-full sm:w-auto cursor-pointer items-center justify-center gap-2.5 rounded-full pill-ivory px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.02]">
                  <Diamond className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  <span>{DIAMOND_CTA_LABEL}</span>
                  <ArrowRight
                    className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </VoucherCtaLink>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {settings.voucherNote}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
