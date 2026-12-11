import { m as motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { RegistrationButton } from "@/components/RegistrationButton";
import { BlueChipLogo } from "@/components/brand/BrandPrimitives";

const nav = [
  { label: "System", href: "#system" },
  { label: "Coach", href: "#coach" },
  { label: "Masterclass", href: "#masterclass" },
  { label: "Results", href: "#results" },
];

export function Navbar() {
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
          className={`flex items-center justify-between rounded-full px-4 py-2.5 transition-all duration-300 ${
            scrolled
              ? "bg-emerald-deep/90 backdrop-blur-md border border-ivory/15 shadow-xl"
              : "border border-transparent"
          }`}
        >
          <Link to="/" aria-label="BlueChip Career OS Home" className="rounded-lg">
            <BlueChipLogo />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            {nav.map((n) => (
              <a
                key={n.label}
                href={n.href}
                className="inline-flex min-h-10 items-center text-sm font-medium text-soft transition-colors hover:text-gold"
              >
                {n.label}
              </a>
            ))}
          </nav>

          <RegistrationButton className="group inline-flex min-h-10 items-center gap-1.5 rounded-full pill-ivory px-4 py-2 text-xs sm:text-sm font-semibold transition-transform hover:scale-[1.03]">
            <span>Reserve Free Seat</span>
            <ArrowRight className="h-3.5 w-3.5 text-ivory-foreground transition-transform group-hover:translate-x-0.5" />
          </RegistrationButton>
        </div>
      </div>
    </motion.header>
  );
}
