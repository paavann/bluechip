import { m as motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FlankedEyebrow } from "@/components/brand/BrandPrimitives";

const faqs = [
  {
    q: "Who is this masterclass designed for?",
    a: "This masterclass is built for mid-to-senior professionals in India with 8–20 years of experience who feel stuck, underpaid, or invisible to recruiters — especially those targeting ₹30L to ₹2Cr roles.",
  },
  {
    q: "How is BlueChip different from other career coaching programs in India?",
    a: "BlueChip Career OS™ is built by a 20+ year corporate recruiter — Deepa Rajan — who has sat on the hiring side of the table. The system combines AI tools, recruiter psychology, LinkedIn authority building, and salary negotiation into one operating system, not just a course.",
  },
  {
    q: "How long does it take to see results with career coaching?",
    a: "Most BlueChip members see measurable changes — recruiter DMs, interview calls, profile views — within 2–4 weeks of implementing the system. Shanmukh landed a 103% salary hike in 45 days.",
  },
  {
    q: "I have 15+ years of experience but still struggle to get interviews. Why?",
    a: "Experience alone does not equal visibility. Most senior professionals are positioned as 'qualified' but not 'strategically visible.' The BlueChip system fixes your positioning, not just your resume.",
  },
  {
    q: "Is this masterclass really free?",
    a: "Yes — the live masterclass is completely free for this cohort. Seats are limited and registration closes once capacity is reached.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="relative py-24 sm:py-28">
      <div className="container mx-auto max-w-4xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>FAQ</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Frequently Asked{" "}
            <span className="gradient-gold-text italic font-semibold">Questions</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="mt-12 rounded-3xl emerald-card-elevated p-3 md:p-6"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-ivory/12 last:border-b-0">
                <AccordionTrigger className="px-4 py-5 text-left font-display text-base md:text-lg font-semibold text-ivory hover:no-underline hover:text-gold">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
