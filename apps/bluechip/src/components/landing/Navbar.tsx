import { m as motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { RegistrationButton } from "@/components/RegistrationButton";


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
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="container mx-auto max-w-7xl px-6">
        <div
          className={`flex items-center justify-between rounded-2xl px-5 py-3 transition-all ${
            scrolled ? "glass-strong" : ""
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5">
            <div className="relative h-8 w-8 rounded-lg gradient-electric glow-electric-sm flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground font-display">B</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm font-semibold tracking-tight">BlueChip</span>
              <span className="text-[10px] text-muted-foreground">Career OS™</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {nav.map((n) => (
              <a
                key={n.label}
                href={n.href}
                className="text-sm text-muted-foreground transition hover:text-foreground"
              >
                {n.label}
              </a>
            ))}
          </nav>

          <RegistrationButton

            className="inline-flex items-center gap-1.5 rounded-lg gradient-electric px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:scale-[1.03]"
          >
            Reserve Free Seat
          </RegistrationButton>
        </div>
      </div>
    </motion.header>
  );
}
