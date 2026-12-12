import logoAsset from "@/assets/bluechip-logo-trimmed.jpg.asset.json";
import portraitAsset from "@/assets/deepa-portrait.png.asset.json";
import launchImage from "@/assets/stage-launch.jpg";
import earnImage from "@/assets/stage-earn.jpg";
import scaleImage from "@/assets/stage-scale.jpg";
import impactImage from "@/assets/stage-impact.jpg";

export const stageImages = {
  LAUNCH: { src: launchImage, alt: "Mapping a career roadmap with a notebook and compass" },
  EARN: { src: earnImage, alt: "Professionals applying their skills to a new project" },
  SCALE: { src: scaleImage, alt: "Professionals building relationships through conversation" },
  IMPACT: { src: impactImage, alt: "An experienced leader mentoring the next generation" },
};

export const brand = {
  logoUrl: logoAsset.url,
  logoAlt: "BlueChipCareer",
  portraitUrl: portraitAsset.url,
  portraitAlt: "Deepa Rajan seated at her desk",
};

export const settings = {
  videoUrl: "https://youtu.be/qxHYsqzUpdA",
  voucherFormUrl: "https://docs.google.com/forms/d/1xpFSIC1cnM5XxOViJ0EA-lRkzBFBBpmJM52GkkdHPPg/edit",
  formWebhookUrl: "",
  pixelId: "",
  whatsappUrl: "",
  showcaseDate: "",
  showcaseTime: "",
  zoomUrl: "",
  showcaseWhatsappGroupUrl: "",
  seatCount: "",
  voucherNote: "A complimentary invitation to the next Diamond Elite Showcase, subject to qualification.",
  privacyUrl: "",
  termsUrl: "",
  refundUrl: "",
  contactEmail: "",
};

export const engines = [
  ["Career stagnation", "Career direction", "Career Growth Engine"],
  ["Skill obsolescence", "New-era skills", "Skill Leverage Engine"],
  ["AI fear", "AI leverage", "AI Leverage Engine"],
  ["Single-income dependency", "Opportunity creation", "Income Opportunity Engine"],
  ["Invisible expert", "Authority and visibility", "Authority Engine"],
  ["Confidence gap", "Structured execution", "Leadership Engine"],
  ["Network gap", "Strategic relationships", "Opportunity Network Engine"],
  ["Information overload", "Implementation", "Implementation Engine"],
  ["Money gap", "Wealth thinking", "Wealth Engine"],
  ["Life imbalance", "Life design", "Life OS"],
] as const;

export const stages = [
  { name: "LAUNCH", label: "Getting clarity", description: "Get clarity and build the freedom roadmap.", finish: "Your 1-year and 3-year direction is defined, with the next career or income path chosen.", engines: "Career Growth · Checkup · Council" },
  { name: "EARN", label: "Creating income opportunities", description: "Create income opportunities from existing and new-era skills.", finish: "At least one clear monetisable pathway or opportunity pipeline is active.", engines: "Skill Leverage · AI Leverage · Income Opportunity" },
  { name: "SCALE", label: "Growing visibility and network", description: "Expand visibility, network and opportunity flow.", finish: "Consistent visibility, stronger relationships and higher-quality opportunities.", engines: "Authority · Opportunity Network · Leadership" },
  { name: "IMPACT", label: "Building wealth and contribution", description: "Build long-term wealth, freedom and contribution.", finish: "Growth supported by wealth habits, life design and leadership impact.", engines: "Wealth · Life OS · Marketplace" },
] as const;

export const outcomes = [
  ["Direction + Career Growth", "1 and 3-year vision, Career Growth Engine, Checkup, Council."],
  ["AI + Skill Leverage", "Job Automation Mastery, Gen AI Bootcamps, AI Codexes, Speed Learning."],
  ["Income + Authority", "Income Opportunity Engine, Authority Engine, thought leadership, marketplace."],
  ["Execution + Accountability", "Control Center, points, challenges, habits, clusters, checkups."],
  ["Network + Opportunity", "Community, Captains and Commanders, Coffee Clubs, industry leaders, Connect."],
  ["Wealth + Life + Recognition", "Wealth Engine, Life OS, certification, awards, service and contribution."],
] as const;

export const careerOs = {
  eyebrow: "THE CAREER OPERATING SYSTEM",
  title: "Command Center — Bluechip CareerOS™",
  intro: "One place to decide your next career move. One system to turn it into action.",
  description: "Bring your goals, skills, visibility, opportunities and weekly execution together. Your coach and community help you choose the direction. CareerOS keeps the next move clear.",
  workspaceLabel: "YOUR NEXT CAREER MOVE",
  workspaceTitle: "From ambition to a clear action plan.",
  planLabel: "YOUR ACTION PATH",
  outcomeLabel: "WHAT YOU WORK TOWARDS",
  supportLabel: "CONNECTED SUPPORT",
  closingTitle: "A clear direction. A practical next step. A system around you.",
  closingText: "Inside Diamond, your Launchpad gives you your first actions on Day 1. Explore the Command Center at the Showcase.",
  cta: "Claim Your Diamond Voucher →",
  pillars: [
    { title: "Choose your direction", text: "Connect your next move to your 1-year and 3-year goals." },
    { title: "Put it into motion", text: "Turn priorities into projects, habits and weekly actions." },
    { title: "Review and recalibrate", text: "Use checkups, progress and coach input to refine your next step." },
  ],
  moves: [
    { label: "Career direction", title: "Make your next move intentional.", description: "Find the career path that fits your experience, ambitions and next chapter.", actions: ["Take stock of your strengths and current career stage.", "Define your 12-month goal and longer-term direction.", "Choose the next career move and map your first actions."], outcome: "A chosen direction and a practical career roadmap.", support: "Career Growth Engine · Checkup · Council" },
    { label: "Skills & opportunity", title: "Turn your expertise into opportunity.", description: "Connect what you already know with new-era skills and AI leverage.", actions: ["Identify the skills that support your chosen opportunity.", "Apply AI to a relevant task or practical project.", "Build a clear pathway to demonstrate and use your expertise."], outcome: "A skill-building plan linked to a career or income opportunity.", support: "Skill Leverage · AI Leverage · Income Opportunity" },
    { label: "Visibility & network", title: "Make your expertise easier to discover.", description: "Build authority and relationships around the work you want to be known for.", actions: ["Clarify your positioning and the expertise you want to share.", "Plan consistent thought leadership and visibility actions.", "Build strategic relationships through the community and Connect."], outcome: "Clear positioning, consistent visibility and purposeful connections.", support: "Authority Engine · Opportunity Network · Connect" },
    { label: "Weekly execution", title: "Keep your priorities moving.", description: "Bring goals, actions, habits and checkups into one implementation rhythm.", actions: ["Choose the priority that moves your goal forward this week.", "Translate it into focused actions and repeatable habits.", "Review progress at your checkup and adjust the next steps."], outcome: "A weekly action rhythm supported by tracking and accountability.", support: "Control Center · Projects · Habits · Checkups" },
  ],
};

export const results = [
  {
    title: "Salary Hike 103% in just 45 days | Real Success Story | Deepa Rajan",
    videoUrl: "https://youtu.be/vtE9Gr8AgKE?si=m4HHuaQPHZlOhvij",
  },
  {
    title: "How My Client Started Earning ₹50K/Month Passive Income in Just 3 Weeks",
    videoUrl: "https://youtu.be/ey_mO6VrDlI?si=PJBEWMxsKUnNxz5g",
  },
] as const;

export const faqs = [
  [
    "What is BlueChip Diamond Elite?",
    "BlueChip Diamond Elite is an advanced implementation ecosystem for experienced professionals who want to combine Human Intelligence and Artificial Intelligence, gain strategic career visibility, and build their next career and income chapter.",
  ],
  [
    "How does Diamond differ from traditional courses?",
    "Rather than isolated courses, Diamond unites ten strategic career engines inside BlueChip CareerOS™—combining mentorship from Deepa Rajan, Gen AI leverage, weekly execution checkups, authority building, and opportunity access in one place.",
  ],
  [
    "What framework guides the Diamond journey?",
    "Your progression follows four structured stages—LAUNCH (getting clarity) → EARN (creating income opportunities) → SCALE (growing visibility and network) → IMPACT (building wealth and contribution)—powered by You, System, and Tribe.",
  ],
  [
    "How do the Showcase and Gen AI Bootcamps work?",
    "You start by claiming a voucher for a complimentary 75-minute live Diamond Elite Showcase to map your goals, identify your stage, and experience the system firsthand. Inside Diamond, Gen AI Bootcamps, live coaching, and weekly implementation sessions run periodically.",
  ],
  [
    "What is CareerOS?",
    "CareerOS is the operating system that helps organise your goals, actions, checkups and progress in one place.",
  ],
] as const;