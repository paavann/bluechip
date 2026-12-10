import { Linkedin, Twitter, Instagram, Youtube } from "lucide-react";

const cols = [
  {
    title: "Platform",
    links: [
      { label: "The System", href: "#system" },
      { label: "Features", href: "#features" },
      { label: "Results", href: "#results" },
      { label: "Pricing", href: "#masterclass" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Career Blog", href: "/blog" },
      { label: "LinkedIn Playbook", href: "https://linkedin.com/in/deeparajan369" },
      { label: "Salary Guide", href: "#masterclass" },
      { label: "Free Tools", href: "#system" },
      { label: "WhatsApp Community", href: "/join-whatsapp" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "Coaches", href: "#coach" },
      { label: "Press", href: "mailto:hello@bluechipcircle.net" },
    ],
  },
];

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Shipping Policy", href: "/shipping-policy" },
];

const socials = [
  { Icon: Linkedin, href: "https://linkedin.com/in/deeparajan369", label: "LinkedIn" },
  { Icon: Twitter, href: "#", label: "Twitter" },
  { Icon: Instagram, href: "https://instagram.com/deepa.bluechipcareer", label: "Instagram" },
  { Icon: Youtube, href: "#", label: "YouTube" },
];

export function Footer() {
  return (
    <footer className="relative border-t border-white/5 py-16">
      <div className="container mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg gradient-electric glow-electric-sm flex items-center justify-center">
                <span className="text-sm font-bold text-primary-foreground font-display">B</span>
              </div>
              <div className="leading-none">
                <p className="font-display text-base font-semibold">BlueChipCircle</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Career OS™</p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm text-muted-foreground leading-relaxed">
              Built for ambitious professionals who want visibility, authority, leadership growth,
              and high-income career opportunities.
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex h-10 w-10 items-center justify-center rounded-lg glass transition hover:bg-white/10 hover:text-electric"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <p className="font-display text-sm font-semibold">{c.title}</p>
              <ul className="mt-5 space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="text-sm text-muted-foreground transition hover:text-foreground"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/5 pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Deepa Rajan. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {legalLinks.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-foreground">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
