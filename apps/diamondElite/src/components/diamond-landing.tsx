import * as Accordion from "@radix-ui/react-accordion";
import { ArrowDown, ArrowRight, Check, ChevronDown, Compass, Diamond, Flag, Focus, Play, Quote, Route as RouteIcon, Sparkles, Target, TrendingUp, Users } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { brand, careerOs, engines, faqs, outcomes, results, settings, stages, stageImages } from "@/content";

declare global {
  interface Window { fbq?: (...args: unknown[]) => void }
}

const ctaLabel = "Claim Your Diamond Voucher →";

function track(event: string) { window.fbq?.("trackCustom", event); }
function goToVoucher() { track("VoucherCTAClick"); document.querySelector("#voucher")?.scrollIntoView({ behavior: "smooth" }); }

function Button({ children = ctaLabel, variant = "primary", onClick = goToVoucher, type = "button", pressed }: { children?: ReactNode; variant?: "primary" | "ghost" | "command"; onClick?: () => void; type?: "button" | "submit"; pressed?: boolean }) {
  return <button type={type} onClick={onClick} aria-pressed={pressed} className={variant === "command" ? "command-move" : variant === "primary" ? "btn-primary" : "btn-ghost"}>{children}</button>;
}

function SectionHeading({ eyebrow, title, intro, light = false }: { eyebrow?: string; title: string; intro?: string; light?: boolean }) {
  return <div className="section-heading">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h2 className={light ? "text-dark-foreground" : "text-foreground"}>{title}</h2>
    {intro && <p className={light ? "text-dark-foreground/70" : "text-muted-foreground"}>{intro}</p>}
  </div>;
}

function PortraitSlot({ name, large = false }: { name: string; large?: boolean }) {
  if (large) return <div className="guide-portrait"><img src={brand.portraitUrl} alt={brand.portraitAlt} width={1254} height={1254} loading="lazy" /></div>;
  return <div className={`img-slot portrait-slot ${large ? "portrait-large" : ""}`} aria-label={`Photo placeholder for ${name}`}>
    <div className="portrait-mark"><Diamond size={large ? 54 : 30} strokeWidth={1} /></div>
    <span>{name}</span>
  </div>;
}

function Header() {
  return <header className="site-header"><div className="header-inner">
    <a className="brand" href="#top"><img className="brand-logo" src={brand.logoUrl} alt={brand.logoAlt} width={72} height={72} /><span>BlueChip <strong>Diamond Elite</strong></span></a>
    <Button />
  </div></header>;
}

function Hero() {
  return <section id="top" className="hero dark-section">
    <div className="container hero-grid">
      <div className="hero-copy">
        <p className="eyebrow">BLUECHIP DIAMOND ELITE · APEX · FOR BLUECHIP ASCENDERS</p>
        <h1><span className="hero-title-lead">How to Become</span><em>Irreplaceable</em><span className="hero-title-tail">in the Evolving Market</span></h1>
        <p className="hero-sub">Ascenders build the path. Apex helps you move through it faster, with a system and a tribe around you.</p>
        <div className="formula" aria-label="Human Intelligence plus Artificial Intelligence equals Irreplaceable">
          <span>Human<br /><b>Intelligence</b></span><i>+</i><span>Artificial<br /><b>Intelligence</b></span><i>=</i><strong>IRREPLACEABLE</strong>
        </div>
        <div className="question-row"><span>Where am I?</span><span>What is my next step?</span><span>Why take it now?</span></div>
        <div className="hero-actions"><Button /><Button variant="ghost" onClick={() => document.querySelector("#video")?.scrollIntoView({ behavior: "smooth" })}><Play size={17} fill="currentColor" /> Watch the 3-minute video</Button></div>
        {settings.seatCount && <p className="seats">{settings.seatCount} Showcase seats available</p>}
      </div>
      <div className="hero-portrait"><div className="hero-portrait-frame"><div className="guide-portrait"><img src={brand.portraitUrl} alt={brand.portraitAlt} width={1254} height={1254} fetchPriority="high" /></div></div><div className="nameplate"><strong>Deepa Rajan</strong><span>India's Recruiter-Turned-AI Career Strategist</span></div></div>
    </div>
    <div className="trust-strip"><div className="container trust-grid"><span><b>20+</b> years in recruitment & L&amp;D</span><span><b>3,000+</b> professionals trained</span><span><b>1,000+</b> member community</span><span>Kelly OCG · Coca-Cola · Tata</span></div></div>
  </section>;
}

function VideoSection() {
  return <section id="video" className="cream-section"><div className="container video-grid">
    <div>{settings.videoUrl ? <div className="video-frame"><iframe src={settings.videoUrl} title="Diamond Elite introduction" allowFullScreen /></div> : <div className="img-slot video-slot"><span className="play-button"><Play fill="currentColor" /></span><b>THE DIAMOND BRIEFING</b><small>3 minutes</small></div>}</div>
    <div><SectionHeading eyebrow="Start here" title="Watch this first. It takes three minutes." /><ul className="tick-list">{["What Diamond is", "Who it is for", "Why it is the fast track", "What result it helps create"].map(x => <li key={x}><Check size={18} />{x}</li>)}</ul></div>
  </div></section>;
}

function EnginesSection() {
  return <section><div className="container"><SectionHeading eyebrow="The connected system" title="Ten problems keep capable professionals stuck. Each one has an engine." intro="You do not need another random course. These problems are connected. Diamond connects the engines so your career, opportunity, execution and environment start reinforcing each other." />
    <div className="engine-grid">{engines.map(([problem, behaviour, engine]) => <article className="engine-card" key={problem}><p>{problem}</p><ArrowDown size={18} /><strong>{behaviour}</strong><div>{engine}</div></article>)}</div>
  </div></section>;
}

function FormulaSection() {
  const cards = [
    ["YOU", "Human Intelligence", "Future-ready identity, confidence, mindset, disciplined execution and wealth thinking."],
    ["SYSTEM", "Artificial Intelligence", "Goals, actions, habits, checkups, points, projects and certification. Powered by CareerOS."],
    ["TRIBE", "Human Intelligence", "Peers, leaders, industry experts, coffee clubs and strategic relationships."],
  ];
  return <section className="dark-section"><div className="container"><SectionHeading eyebrow="The Irreplaceable Accelerator" title="Knowledge alone has not solved it. Three things must change together." light />
    <div className="formula formula-wide"><span>Human Intelligence</span><i>+</i><span>Artificial Intelligence</span><i>=</i><strong>IRREPLACEABLE</strong></div>
    <div className="three-grid">{cards.map(([name, type, text]) => <article className="dark-card" key={name}><Sparkles /><p>{type}</p><h3>{name}</h3><span>{text}</span></article>)}</div>
    <p className="closing-line">YOU changes the player. <span>SYSTEM changes the process.</span> TRIBE changes the environment.</p>
  </div></section>;
}

function StagesSection() {
  return <section className="cream-section"><div className="container"><SectionHeading eyebrow="Your progress map" title="Which stage are you in? Your next system becomes obvious." />
    <div className="stage-grid">{stages.map(stage => <article className="stage-card" key={stage.name}><div className="stage-copy"><h3>{stage.name}</h3><p className="stage-description">{stage.description}</p><figure className="stage-image"><img src={stageImages[stage.name].src} alt={stageImages[stage.name].alt} width={1024} height={640} loading="lazy" /></figure><div className="stage-finish"><small>FINISH LINE</small><p>{stage.finish}</p></div></div><footer>{stage.engines}</footer></article>)}</div>
  </div></section>;
}

function OutcomesSection() {
  return <section className="dark-section outcomes-section"><div className="container"><SectionHeading eyebrow="The environment" title="One connected environment. Six outcomes." light />
    <div className="outcome-grid">{outcomes.map(([name, text]) => <article className="outcome-card" key={name}><h3>{name}</h3><p>{text}</p><span className="outcome-rule" aria-hidden="true" /></article>)}</div>
  </div></section>;
}

function CareerOsSection() {
  const [selected, setSelected] = useState(0);
  const move = careerOs.moves[selected] ?? careerOs.moves[0];
  const moveIcons = [Compass, TrendingUp, Users, Focus];
  const pillarIcons = [Target, RouteIcon, Flag];
  if (!move) return null;
  return <section id="career-os" className="command-section" aria-labelledby="command-title"><div className="container">
    <div className="command-intro"><div><p className="eyebrow">{careerOs.eyebrow}</p><h2 id="command-title">{careerOs.title}</h2></div><div><p className="command-lead">{careerOs.intro}</p><p className="command-description">{careerOs.description}</p></div></div>
    <div className="command-pillars">{careerOs.pillars.map((pillar, index) => { const Icon = pillarIcons[index] ?? Target; return <div key={pillar.title}><Icon size={23} strokeWidth={1.5} /><h3>{pillar.title}</h3><p>{pillar.text}</p></div>; })}</div>
    <div className="command-workspace"><div className="command-workspace-heading"><Diamond size={26} strokeWidth={1.3} /><div><p className="eyebrow">{careerOs.workspaceLabel}</p><h3>{careerOs.workspaceTitle}</h3></div></div>
      <div className="command-layout"><nav className="command-moves" aria-label={careerOs.workspaceLabel}>{careerOs.moves.map((item, index) => { const Icon = moveIcons[index] ?? Compass; return <Button key={item.label} variant="command" pressed={selected === index} onClick={() => setSelected(index)}><Icon size={20} strokeWidth={1.5} /><span>{item.label}</span><ArrowRight size={17} /></Button>; })}</nav>
        <div className="command-plan" aria-live="polite" aria-atomic="true"><h3>{move.title}</h3><p className="command-plan-description">{move.description}</p><p className="command-small-label">{careerOs.planLabel}</p><ul>{move.actions.map(action => <li key={action}><Check size={18} /><span>{action}</span></li>)}</ul><div className="command-outcome"><p className="command-small-label">{careerOs.outcomeLabel}</p><p>{move.outcome}</p></div><div className="command-support"><p className="command-small-label">{careerOs.supportLabel}</p><p>{move.support}</p></div></div>
      </div>
    </div>
    <div className="command-closing"><div><h3>{careerOs.closingTitle}</h3><p>{careerOs.closingText}</p></div><Button>{careerOs.cta}</Button></div>
  </div></section>;
}

function ComparisonSection() {
  const comparisons = [["Knowing what to do", "Doing it every week"], ["Learning alone", "A system and a tribe around you"], ["AI as a threat", "AI as a copilot"], ["Silent expertise", "Visible authority"], ["Motivation that fades", "Tracking and accountability"], ["Scattered courses", "One connected implementation environment"]];
  return <section className="cream-section"><div className="container"><SectionHeading eyebrow="The distinction" title="Same market. Two speeds." /><div className="comparison"><div className="compare-head"><span>Learning the path</span><strong>Moving faster with Apex</strong></div>{comparisons.map(([from, to]) => <div className="compare-row" key={from}><span>{from}</span><ArrowRight /><strong><Check size={17} />{to}</strong></div>)}</div></div></section>;
}

function ResultsSection() {
  return <section><div className="container"><SectionHeading eyebrow="Verified member results" title="Real people. Meaningful momentum." /><div className="results-grid">{results.map((result) => <article className="result-card" key={result.name}><PortraitSlot name={result.name} /><Quote /><h3>{result.result}</h3><p>{result.name}</p>{result.quote && <small>{result.quote}</small>}</article>)}</div><p className="disclaimer-note">Individual results. Not typical. See disclaimer below.</p></div></section>;
}

function FitSection() {
  const forItems = ["Want to build their next career and income chapter faster", "Want to use AI, visibility and new opportunities to grow", "Have strong experience the market does not yet see", "Are ready to implement every week with a system and a tribe"];
  const notItems = ["Anyone looking for a guaranteed job or placement", "Anyone who wants more content but not more action"];
  return <section className="cream-section"><div className="container"><SectionHeading eyebrow="A clear fit" title="Diamond is built for action." /><div className="fit-grid"><article><p>DIAMOND IS BUILT FOR PROFESSIONALS WHO</p><ul>{forItems.map(x => <li key={x}><Check />{x}</li>)}</ul></article><article className="not-for"><p>DIAMOND IS NOT FOR</p><ul>{notItems.map(x => <li key={x}><span>×</span>{x}</li>)}</ul></article></div></div></section>;
}

function DeepaSection() {
  return <section><div className="container deepa-grid"><PortraitSlot name="Deepa Rajan" large /><div><SectionHeading eyebrow="Meet your guide" title="Deepa Rajan" /><blockquote>“I spent 20+ years inside corporate recruitment and L&amp;D at Kelly OCG, Coca-Cola and Tata. I sat on the hiring side. I know what gets a profile shortlisted and what gets it ignored.”</blockquote><p>Today I help mid-to-senior professionals combine that insight with AI to become the person the market cannot overlook. I have trained 3,000+ professionals. My values are Family, Financial Freedom and Service. They shape how I coach.</p><div className="signature">Recruiter-Turned-AI Career Strategist</div></div></div></section>;
}

function VoucherForm() {
  const [submitted, setSubmitted] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const params = new URLSearchParams(window.location.search);
    ["src", "utm_source", "utm_medium", "utm_campaign"].forEach(key => data.append(key, params.get(key) ?? ""));
    data.append("page_url", window.location.href); data.append("timestamp", new Date().toISOString());
    if (settings.formWebhookUrl) await fetch(settings.formWebhookUrl, { method: "POST", mode: "no-cors", body: data });
    window.fbq?.("track", "Lead"); setSubmitted(true);
  };
  if (submitted) return <div className="success-panel"><div className="success-icon"><Check /></div><p className="eyebrow">Application received</p><h3>Your voucher request is in.</h3>{(settings.showcaseDate || settings.showcaseTime) && <div className="event-date">{settings.showcaseDate}<span>{settings.showcaseTime}</span></div>}<div className="success-actions">{settings.zoomUrl && <a className="btn-primary" href={settings.zoomUrl}>Join the Zoom</a>}{settings.showcaseWhatsappGroupUrl && <a className="btn-ghost" href={settings.showcaseWhatsappGroupUrl}>Join the WhatsApp group</a>}</div><ol><li>Join the group.</li><li>Write down the one outcome you refuse to postpone for another year.</li><li>Keep 75 minutes distraction-free and bring your 12-month goal.</li></ol></div>;
  return <form className="voucher-form" onSubmit={submit}>
    <div className="form-row"><label>Full name<input name="full_name" required autoComplete="name" /></label><label>Email<input name="email" type="email" required autoComplete="email" /></label></div>
    <label>WhatsApp number<input name="whatsapp" type="tel" required autoComplete="tel" /></label>
    <label>What is the number one career or income outcome you want in the next 12 months?<textarea name="outcome" required rows={3} /></label>
    <div className="form-row"><label>Which stage are you in right now?<select name="stage" required defaultValue=""><option value="" disabled>Select your stage</option>{stages.map(x => <option key={x.name} value={x.name}>{x.name} ({x.label})</option>)}</select></label><label>What is the biggest obstacle stopping you?<select name="obstacle" required defaultValue=""><option value="" disabled>Select an obstacle</option>{engines.map(x => <option key={x[0]}>{x[0]}</option>)}<option>Other</option></select></label></div>
    <label>What have you already tried?<textarea name="tried" required rows={3} /></label>
    <label>How committed are you to implementing over the next 12 months?<select name="commitment" required defaultValue=""><option value="" disabled>Select your commitment</option>{["Fully committed", "Very committed", "Somewhat committed", "Still exploring"].map(x => <option key={x}>{x}</option>)}</select></label>
    <label>Why do you believe Diamond could be the right next step now?<textarea name="why_now" required rows={3} /></label>
    <label className="consent"><input name="consent" type="checkbox" required /><span>I agree to receive Showcase details by WhatsApp and email.{settings.privacyUrl && <> Read the <a href={settings.privacyUrl}>Privacy Policy</a>.</>}</span></label>
    <Button type="submit" onClick={() => undefined}>CLAIM YOUR DIAMOND VOUCHER</Button><p className="form-note">No pressure. Join the Showcase live and decide after you see the full picture.</p>
  </form>;
}

function VoucherSection() {
  return <section id="voucher" className="dark-section voucher-section"><div className="container voucher-container"><SectionHeading eyebrow="Your invitation" title="Ready to build your next career + income chapter faster?" intro="Claim your BlueChip Diamond voucher and see if you qualify for the next Diamond Elite Showcase." light /><VoucherForm /></div></section>;
}

function FaqSection() {
  return <section><div className="container faq-container"><SectionHeading eyebrow="Before you apply" title="Questions, answered honestly." /><Accordion.Root type="single" collapsible className="faq-list">{faqs.map(([q, a]) => <Accordion.Item value={q} key={q}><Accordion.Header><Accordion.Trigger>{q}<ChevronDown /></Accordion.Trigger></Accordion.Header><Accordion.Content><p>{a}</p></Accordion.Content></Accordion.Item>)}</Accordion.Root></div></section>;
}

function Footer() {
  const links = [["Privacy Policy", settings.privacyUrl], ["Terms", settings.termsUrl], ["Refund Policy", settings.refundUrl]];
  return <><section className="final-cta dark-section"><div className="container"><Diamond /><h2>Your experience is strong.<br />Make it impossible to overlook.</h2><Button /></div></section><footer><div className="container footer-main"><div className="brand"><img className="brand-logo" src={brand.logoUrl} alt={brand.logoAlt} width={72} height={72} /><span>BlueChip <strong>Circle</strong></span></div><nav>{links.filter(([, url]) => url).map(([name, url]) => <a href={url} key={name}>{name}</a>)}{settings.contactEmail && <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}</nav></div><div className="container footer-legal">Results shown are individual outcomes from BlueChip Circle members. They are not typical and are not a guarantee. Outcomes depend on your effort, profile, experience and market conditions. BlueChip Diamond Elite is career coaching, tools and community. It is not a placement or recruitment service. This site is not part of Facebook or Meta Platforms, Inc. and is not endorsed by Facebook or Meta in any way. © BlueChip Circle.</div></footer></>;
}

export function DiamondLanding() {
  useEffect(() => {
    if (settings.pixelId) {
      const script = document.createElement("script"); script.async = true; script.src = "https://connect.facebook.net/en_US/fbevents.js"; document.head.appendChild(script);
      window.fbq = window.fbq ?? function (...args: unknown[]) { const fbq = window.fbq as unknown as { queue?: unknown[] }; fbq.queue = fbq.queue ?? []; fbq.queue.push(args); };
      window.fbq("init", settings.pixelId); window.fbq("track", "PageView");
    }
    let fired = false;
    const onScroll = () => { if (!fired && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight / 2) { fired = true; track("ViewContent"); } };
    window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <main><Header /><Hero /><VideoSection /><EnginesSection /><FormulaSection /><StagesSection /><OutcomesSection /><CareerOsSection /><ComparisonSection /><ResultsSection /><FitSection /><DeepaSection /><VoucherSection /><FaqSection /><Footer />{settings.whatsappUrl && <a className="whatsapp" href={settings.whatsappUrl} aria-label="Open WhatsApp">WA</a>}<div className="mobile-cta"><Button /></div></main>;
}