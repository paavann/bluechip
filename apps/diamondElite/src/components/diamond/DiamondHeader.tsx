import { BlueChipLogo } from "@bluechip/ui";
import { m as motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { scrollToVoucher } from "./actions";

const navItems = [
  { label: "Briefing", href: "#video" },
  { label: "Engines", href: "#engines" },
  { label: "Stages", href: "#stages" },
  { label: "CareerOS", href: "#career-os" },
  { label: "Results", href: "#results" },
];

export function DiamondHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="container mx-auto max-w-7xl px-6">
        <div
          className={`flex items-center justify-between gap-4 rounded-full px-4 py-2.5 transition-all duration-300 ${
            scrolled
              ? "bg-emerald-deep/90 backdrop-blur-md border border-ivory/15 shadow-xl"
              : "border border-transparent"
          }`}
        >
          <a href="#top" aria-label="BlueChip Diamond Elite Home" className="rounded-lg">
            <BlueChipLogo subtitle="Diamond Elite" />
          </a>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-10 items-center text-sm font-medium whitespace-nowrap text-soft transition-colors hover:text-gold"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={scrollToVoucher}
            className="group inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full pill-ivory px-4 py-2 text-xs sm:text-sm font-semibold transition-transform hover:scale-[1.03]"
          >
            <span className="sm:hidden">Claim Voucher</span>
            <span className="hidden sm:inline">Claim Your Diamond Voucher</span>
            <ArrowRight
              className="h-3.5 w-3.5 text-ivory-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.header>
  );
}
