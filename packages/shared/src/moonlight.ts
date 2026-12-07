export const MOONLIGHT_VISIBILITY_MODES = ["stealth_b2b", "balanced", "public_brand"] as const;
export type MoonlightVisibilityMode = (typeof MOONLIGHT_VISIBILITY_MODES)[number];

export const MOONLIGHT_VISIBILITY_META: Record<
  MoonlightVisibilityMode,
  { label: string; description: string }
> = {
  stealth_b2b: {
    label: "Stealth / Behind-the-Scenes",
    description:
      "Focus on private B2B delivery, warm intros, and low-profile engagements without public posting.",
  },
  balanced: {
    label: "Balanced / Selective",
    description:
      "Warm network, niche communities, and discreet positioning alongside your day job.",
  },
  public_brand: {
    label: "Public Brand & Inbound",
    description:
      "Active LinkedIn authority, workshops, mentoring pages, and public creator funnels.",
  },
};

export const MOONLIGHT_CATEGORIES = [
  "advisory",
  "freelance",
  "coaching",
  "workshops",
  "audits",
  "digital_assets",
  "writing",
  "micro_products",
] as const;
export type MoonlightCategory = (typeof MOONLIGHT_CATEGORIES)[number];

export const MOONLIGHT_CATEGORY_META: Record<
  MoonlightCategory,
  { label: string; shortLabel: string }
> = {
  advisory: { label: "Fractional & Advisory", shortLabel: "Advisory" },
  freelance: { label: "Freelance Consulting", shortLabel: "Freelance" },
  coaching: { label: "1:1 Coaching & Mentoring", shortLabel: "Coaching" },
  workshops: { label: "Workshops & Corporate Training", shortLabel: "Workshops" },
  audits: { label: "Specialized Audits & Reviews", shortLabel: "Audits" },
  digital_assets: { label: "Templates & Digital Assets", shortLabel: "Digital Assets" },
  writing: { label: "Technical / Ghostwriting", shortLabel: "Writing" },
  micro_products: { label: "Micro-SaaS & Weekend Builds", shortLabel: "Micro-Products" },
};

export const MOONLIGHT_CONFLICT_RISKS = ["low", "medium", "high"] as const;
export type MoonlightConflictRisk = (typeof MOONLIGHT_CONFLICT_RISKS)[number];

export const MOONLIGHT_SERVICE_SLUGS = [
  "opportunity_radar",
  "skill_audit",
  "offer_builder",
  "rate_modeler",
  "bio_copy",
  "icp_platforms",
  "outreach_kit",
  "safety_planner",
  "launch_tracker",
] as const;
export type MoonlightServiceSlug = (typeof MOONLIGHT_SERVICE_SLUGS)[number];

export const MOONLIGHT_RUNNABLE_SERVICE_SLUGS = [
  "skill_audit",
  "offer_builder",
  "rate_modeler",
  "bio_copy",
  "icp_platforms",
  "outreach_kit",
  "safety_planner",
] as const;
export type MoonlightRunnableServiceSlug = (typeof MOONLIGHT_RUNNABLE_SERVICE_SLUGS)[number];

export type MoonlightServiceGroup = "discover" | "package" | "execute";

export type MoonlightServiceMeta = {
  slug: MoonlightServiceSlug;
  group: MoonlightServiceGroup;
  name: string;
  tagline: string;
  requiresOpportunity: boolean;
};

export const MOONLIGHT_SERVICES: readonly MoonlightServiceMeta[] = [
  {
    slug: "opportunity_radar",
    group: "discover",
    name: "Opportunity Radar",
    tagline: "6–10 personalized side-income paths matched to your resume, CPI, and constraints.",
    requiresOpportunity: false,
  },
  {
    slug: "skill_audit",
    group: "discover",
    name: "Skill Monetization Audit",
    tagline:
      "Rank your highest-paying resume skills and small bridge gaps that unlock higher rates.",
    requiresOpportunity: false,
  },
  {
    slug: "offer_builder",
    group: "package",
    name: "Offer & Package Builder",
    tagline: "Turn your expertise into 3 sellable tiers: Quick Audit, Fixed Sprint, and Retainer.",
    requiresOpportunity: false,
  },
  {
    slug: "rate_modeler",
    group: "package",
    name: "Rate & Income Modeler",
    tagline:
      "Calibrate hourly/project/retainer pricing and exact hours needed for your monthly goal.",
    requiresOpportunity: false,
  },
  {
    slug: "bio_copy",
    group: "package",
    name: "Side-Hustle Bio & Page Copy",
    tagline: "Generate consulting bio variants, LinkedIn Services blurbs, and a sharp value pitch.",
    requiresOpportunity: false,
  },
  {
    slug: "icp_platforms",
    group: "execute",
    name: "Buyer (ICP) & Platform Finder",
    tagline: "Pinpoint who buys this service and the exact platforms or communities to find them.",
    requiresOpportunity: false,
  },
  {
    slug: "outreach_kit",
    group: "execute",
    name: "Outreach & Proposal Kit",
    tagline:
      "Warm DMs, cold outreach, discovery call guide, and 1-page SOW grounded in your proofs.",
    requiresOpportunity: false,
  },
  {
    slug: "safety_planner",
    group: "execute",
    name: "Day-Job Safety & Weekly Planner",
    tagline:
      "NDA/conflict guardrails and a realistic weekly schedule built around your full-time role.",
    requiresOpportunity: false,
  },
  {
    slug: "launch_tracker",
    group: "execute",
    name: "Saved Paths & 30-Day Tracker",
    tagline: "Bookmark chosen pathways and check off weekly launch steps toward your first client.",
    requiresOpportunity: false,
  },
] as const;

export const DAY_JOB_SAFETY_DISCLAIMER =
  "Informational planning checklist only — not legal, employment, or tax advice. Review your employment contract, IP clauses, and applicable tax rules before taking paid side engagements.";

export type MoonlightCalibration = {
  weeklyHours: number;
  monthlyTargetInr: number | null;
  visibilityMode: MoonlightVisibilityMode;
  dayJobConstraints: string;
  preferredFormats: MoonlightCategory[];
  additionalNotes: string;
};

export type MoonlightSprintStep = {
  id: string;
  week: 1 | 2 | 3 | 4;
  title: string;
  detail: string;
  completed: boolean;
};

export type MoonlightOpportunity = {
  id: string;
  batchId: string;
  title: string;
  category: MoonlightCategory;
  tagline: string;
  fitRationale: string;
  resumeSignals: string[];
  estMonthlyMinInr: number;
  estMonthlyMaxInr: number;
  estHourlyInr: number;
  hoursPerWeek: number;
  timeToFirstRupee: string;
  conflictRisk: MoonlightConflictRisk;
  visibilityFit: MoonlightVisibilityMode;
  isSaved: boolean;
  sprintSteps: MoonlightSprintStep[];
  createdAt: string;
};

export type SkillAuditOutput = {
  summary: string;
  topMonetizableSkills: Array<{
    skill: string;
    buyerNeed: string;
    marketRateBand: string;
    proofFromResume: string;
  }>;
  bridgeGaps: Array<{
    gap: string;
    whyItUnlocksHigherPay: string;
    quickWeekendFix: string;
  }>;
};

export type OfferBuilderOutput = {
  positioningHook: string;
  tiers: Array<{
    tierName: string;
    format: string;
    priceSuggestionInr: string;
    turnaround: string;
    deliverables: string[];
    idealFor: string;
  }>;
};

export type RateModelerOutput = {
  recommendedHourlyInr: number;
  recommendedSprintInr: number;
  recommendedRetainerInr: number;
  monthlyMathSummary: string;
  scenarios: Array<{
    label: string;
    mixDescription: string;
    hoursPerWeek: number;
    projectedMonthlyInr: number;
  }>;
  pricingGuardrails: string[];
};

export type BioCopyOutput = {
  oneLinePitch: string;
  consultingBios: Array<{ label: string; copy: string }>;
  linkedinServicesBlurb: string;
  credibilityBullets: string[];
};

export type IcpPlatformsOutput = {
  idealBuyers: Array<{
    persona: string;
    companyStage: string;
    painTrigger: string;
    searchFilterCue: string;
  }>;
  recommendedPlatforms: Array<{
    platform: string;
    whyItFits: string;
    profileAngle: string;
  }>;
  firstWeekChannels: string[];
};

export type OutreachKitOutput = {
  warmNetworkMessages: Array<{ label: string; message: string }>;
  coldOutreachScripts: Array<{ channel: string; message: string }>;
  discoveryCallQuestions: string[];
  onePageSowOutline: {
    title: string;
    problemStatement: string;
    scopeBullets: string[];
    timelineAndTerms: string;
  };
};

export type SafetyPlannerOutput = {
  disclaimer: string;
  overallRiskLevel: MoonlightConflictRisk;
  guardrailsChecklist: Array<{
    area: string;
    statusNote: string;
    actionItem: string;
  }>;
  weeklyTimeBlocks: Array<{
    slot: string;
    hours: number;
    focus: string;
  }>;
};

export type MoonlightServiceOutput =
  | { slug: "skill_audit"; data: SkillAuditOutput }
  | { slug: "offer_builder"; data: OfferBuilderOutput }
  | { slug: "rate_modeler"; data: RateModelerOutput }
  | { slug: "bio_copy"; data: BioCopyOutput }
  | { slug: "icp_platforms"; data: IcpPlatformsOutput }
  | { slug: "outreach_kit"; data: OutreachKitOutput }
  | { slug: "safety_planner"; data: SafetyPlannerOutput };

export type MoonlightJsonValue =
  string | number | boolean | null | MoonlightJsonValue[] | { [key: string]: MoonlightJsonValue };

export type MoonlightServiceRunRecord = {
  id: string;
  opportunityId: string | null;
  serviceSlug: MoonlightRunnableServiceSlug;
  inputPayload: { [key: string]: MoonlightJsonValue };
  outputPayload: { [key: string]: MoonlightJsonValue };
  createdAt: string;
};

/** Generates a 4-week actionable 30-day sprint checklist when saving an opportunity. */
export function buildDefaultMoonlightSprintSteps(
  opportunityTitle: string,
  category: MoonlightCategory,
): MoonlightSprintStep[] {
  const categoryLabel = MOONLIGHT_CATEGORY_META[category].shortLabel.toLowerCase();
  return [
    {
      id: "w1-offer",
      week: 1,
      title: "Lock your starter offer & floor rate",
      detail: `Use Offer & Package Builder + Rate Modeler to define a crisp 1-page ${categoryLabel} scope for "${opportunityTitle}".`,
      completed: false,
    },
    {
      id: "w1-safety",
      week: 1,
      title: "Run Day-Job Safety & time block",
      detail:
        "Confirm non-compete/conflict boundaries and reserve your dedicated weekly side-income hours on your calendar.",
      completed: false,
    },
    {
      id: "w2-proof",
      week: 2,
      title: "Publish positioning & proof sample",
      detail:
        "Adapt your Side-Hustle Bio copy and attach 2 anonymized Career Proofs as credibility anchors.",
      completed: false,
    },
    {
      id: "w2-list",
      week: 2,
      title: "Build a list of 15 target buyers or platforms",
      detail:
        "Use Buyer & Platform Finder to shortlist 10 warm/cold decision-makers and set up 1–2 niche profiles.",
      completed: false,
    },
    {
      id: "w3-outreach",
      week: 3,
      title: "Send 10 tailored outreach messages & run 2 calls",
      detail:
        "Use Outreach & Proposal Kit scripts to book discovery chats focused on buyer pain points.",
      completed: false,
    },
    {
      id: "w4-close",
      week: 4,
      title: "Send first starter proposal & deliver pilot win",
      detail:
        "Share the 1-page SOW from Outreach Kit for a low-friction paid pilot or starter sprint.",
      completed: false,
    },
  ];
}

/** Toggles a sprint step by ID and returns the updated list alongside progress metrics. */
export function toggleSprintStepList(
  steps: readonly MoonlightSprintStep[],
  stepId: string,
): {
  steps: MoonlightSprintStep[];
  completedCount: number;
  totalCount: number;
  progressPercent: number;
} {
  const nextSteps = steps.map((step) =>
    step.id === stepId ? { ...step, completed: !step.completed } : { ...step },
  );
  const totalCount = nextSteps.length;
  const completedCount = nextSteps.filter((step) => step.completed).length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  return {
    steps: nextSteps,
    completedCount,
    totalCount,
    progressPercent,
  };
}

/** Formats INR amounts compactly for opportunity cards and rate tables. */
export function formatInrCompact(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  if (safe >= 100_000) {
    const lakhs = safe / 100_000;
    const rounded = lakhs >= 10 ? Math.round(lakhs) : Math.round(lakhs * 10) / 10;
    return `₹${rounded}L`;
  }
  return `₹${safe.toLocaleString("en-IN")}`;
}

/** Projects realistic monthly earnings assuming a conservative billable utilization ratio. */
export function computeMonthlyEarningsCapacity(
  hourlyInr: number,
  weeklyHours: number,
  billableRatio = 0.7,
): number {
  const safeHourly = Math.max(0, hourlyInr);
  const safeHours = Math.max(0, weeklyHours);
  const ratio = Math.min(1, Math.max(0.1, billableRatio));
  return Math.round(safeHourly * safeHours * 4.3 * ratio);
}

/** Builds a compact text context block for the Moonlight Coach chat system prompt. */
export function buildMoonlightCoachContextBlock(params: {
  calibration: MoonlightCalibration;
  careerProfile: {
    jobTitle: string | null;
    industry: string | null;
    yearsExperience: number | null;
    city: string | null;
    cpiScore: number;
    scores: Record<string, number>;
  };
  resumeSummaryText: string | null;
  proofTitles: string[];
  activeOpportunity?: Pick<
    MoonlightOpportunity,
    | "title"
    | "category"
    | "tagline"
    | "estMonthlyMinInr"
    | "estMonthlyMaxInr"
    | "hoursPerWeek"
    | "conflictRisk"
  > | null;
  recentServicesSummary?: string[];
}): string {
  const lines: string[] = [
    "=== MEMBER CAREER & MOONLIGHT CONTEXT ===",
    `Role: ${params.careerProfile.jobTitle ?? "Unknown"} | Industry: ${params.careerProfile.industry ?? "Unknown"} | Experience: ${params.careerProfile.yearsExperience ?? "?"} yrs | City: ${params.careerProfile.city ?? "Unknown"}`,
    `CPI: ${params.careerProfile.cpiScore} (${Object.entries(params.careerProfile.scores)
      .map(([k, v]) => `${k}:${v}`)
      .join(", ")})`,
    `Moonlight Calibration: ${params.calibration.weeklyHours} hrs/wk | Target: ${
      params.calibration.monthlyTargetInr != null
        ? `${formatInrCompact(params.calibration.monthlyTargetInr)}/mo`
        : "Not set"
    } | Visibility: ${MOONLIGHT_VISIBILITY_META[params.calibration.visibilityMode].label}`,
  ];

  if (params.calibration.dayJobConstraints.trim()) {
    lines.push(`Day-job / NDA constraints: ${params.calibration.dayJobConstraints.trim()}`);
  }
  if (params.calibration.preferredFormats.length) {
    lines.push(
      `Preferred formats: ${params.calibration.preferredFormats
        .map((c) => MOONLIGHT_CATEGORY_META[c].label)
        .join(", ")}`,
    );
  }
  if (params.proofTitles.length) {
    lines.push(`Verified Career Proofs: ${params.proofTitles.slice(0, 6).join(" | ")}`);
  }
  if (params.resumeSummaryText?.trim()) {
    lines.push(`Saved Profile Resume:\n${params.resumeSummaryText.trim()}`);
  }
  if (params.activeOpportunity) {
    const opp = params.activeOpportunity;
    lines.push(
      `Active Moonlight Opportunity: "${opp.title}" (${MOONLIGHT_CATEGORY_META[opp.category].label}) — ${opp.tagline} | Est: ${formatInrCompact(opp.estMonthlyMinInr)}-${formatInrCompact(opp.estMonthlyMaxInr)}/mo @ ${opp.hoursPerWeek} hrs/wk | Risk: ${opp.conflictRisk}`,
    );
  }
  if (params.recentServicesSummary?.length) {
    lines.push(`Recent Moonlight outputs:\n${params.recentServicesSummary.slice(0, 4).join("\n")}`);
  }
  return lines.join("\n");
}
