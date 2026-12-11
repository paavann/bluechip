import { FlankedEyebrow } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faqs } from "@/content";

export function FaqSection() {
  return (
    <section id="faq" className="relative py-20 sm:py-24">
      <div className="container mx-auto max-w-4xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <FlankedEyebrow>Before You Apply</FlankedEyebrow>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory">
            Questions,{" "}
            <span className="gradient-gold-text italic font-semibold">answered honestly.</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, delay: 0.06 }}
          className="mt-12 rounded-3xl emerald-card-elevated p-3 md:p-6"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map(([question, answer], idx) => (
              <AccordionItem
                key={question}
                value={`faq-${idx}`}
                className="border-ivory/12 last:border-b-0"
              >
                <AccordionTrigger className="px-4 py-5 text-left font-display text-base md:text-lg font-semibold text-ivory hover:no-underline hover:text-gold">
                  {question}
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-5 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  <p>{answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
