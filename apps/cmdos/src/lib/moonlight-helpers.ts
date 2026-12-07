import { z } from "zod";
import {
  buildDefaultMoonlightSprintSteps,
  DAY_JOB_SAFETY_DISCLAIMER,
  formatInrCompact,
  MOONLIGHT_CATEGORIES,
  MOONLIGHT_CATEGORY_META,
  MOONLIGHT_CONFLICT_RISKS,
  MOONLIGHT_RUNNABLE_SERVICE_SLUGS,
  MOONLIGHT_VISIBILITY_META,
  MOONLIGHT_VISIBILITY_MODES,
  type BioCopyOutput,
  type IcpPlatformsOutput,
  type MoonlightCalibration,
  type MoonlightJsonValue,
  type MoonlightOpportunity,
  type MoonlightRunnableServiceSlug,
  type MoonlightServiceOutput,
  type MoonlightServiceRunRecord,
  type MoonlightSprintStep,
  type OfferBuilderOutput,
  type OutreachKitOutput,
  type RateModelerOutput,
  type SafetyPlannerOutput,
  type SkillAuditOutput,
} from "@bluechip/shared/moonlight";
import {
  formatProfileResumePromptContext,
  redactResumeContactPii,
  type ProfileResumeSummary,
} from "@bluechip/shared/profile-resume";

export const MOONLIGHT_AI_TIMEOUT_MS = 28_000;

export const moonlightCalibrationInputSchema = z.object({
  weeklyHours: z.coerce.number().int().min(1).max(60).default(5),
  monthlyTargetInr: z
    .union([z.coerce.number().int().min(0).max(50_000_000), z.null()])
    .default(null),
  visibilityMode: z.enum(MOONLIGHT_VISIBILITY_MODES).default("balanced"),
  dayJobConstraints: z.string().trim().max(600).default(""),
  preferredFormats: z.array(z.enum(MOONLIGHT_CATEGORIES)).max(8).default([]),
  additionalNotes: z.string().trim().max(800).default(""),
});

export type MoonlightCalibrationInput = z.infer<typeof moonlightCalibrationInputSchema>;

export const runMoonlightServiceInputSchema = z.object({
  serviceSlug: z.enum(MOONLIGHT_RUNNABLE_SERVICE_SLUGS),
  opportunityId: z.string().uuid().optional().nullable(),
  customFocus: z.string().trim().max(500).optional().nullable(),
});

export type RunMoonlightServiceInput = z.infer<typeof runMoonlightServiceInputSchema>;

export const opportunityRadarItemAiSchema = z.object({
  title: z.string().trim().min(1).max(120),
  category: z.enum(MOONLIGHT_CATEGORIES),
  tagline: z.string().trim().min(1).max(200),
  fitRationale: z.string().trim().min(1).max(420),
  resumeSignals: z.array(z.string().trim().min(1).max(160)).min(1).max(4),
  estMonthlyMinInr: z.number().min(0).max(50_000_000),
  estMonthlyMaxInr: z.number().min(0).max(50_000_000),
  estHourlyInr: z.number().min(0).max(1_000_000),
  hoursPerWeek: z.number().min(1).max(60),
  timeToFirstRupee: z.string().trim().min(1).max(80),
  conflictRisk: z.enum(MOONLIGHT_CONFLICT_RISKS),
  visibilityFit: z.enum(MOONLIGHT_VISIBILITY_MODES),
});

export const opportunityRadarAiSchema = z.object({
  opportunities: z.array(opportunityRadarItemAiSchema).min(6).max(10),
});

export const skillAuditAiSchema = z.object({
  summary: z.string().trim().min(1).max(500),
  topMonetizableSkills: z
    .array(
      z.object({
        skill: z.string().trim().min(1).max(100),
        buyerNeed: z.string().trim().min(1).max(240),
        marketRateBand: z.string().trim().min(1).max(100),
        proofFromResume: z.string().trim().min(1).max(240),
      }),
    )
    .min(3)
    .max(6),
  bridgeGaps: z
    .array(
      z.object({
        gap: z.string().trim().min(1).max(120),
        whyItUnlocksHigherPay: z.string().trim().min(1).max(240),
        quickWeekendFix: z.string().trim().min(1).max(240),
      }),
    )
    .min(2)
    .max(4),
});

export const offerBuilderAiSchema = z.object({
  positioningHook: z.string().trim().min(1).max(280),
  tiers: z
    .array(
      z.object({
        tierName: z.string().trim().min(1).max(100),
        format: z.string().trim().min(1).max(100),
        priceSuggestionInr: z.string().trim().min(1).max(80),
        turnaround: z.string().trim().min(1).max(80),
        deliverables: z.array(z.string().trim().min(1).max(180)).min(2).max(5),
        idealFor: z.string().trim().min(1).max(200),
      }),
    )
    .min(3)
    .max(3),
});

export const rateModelerAiSchema = z.object({
  recommendedHourlyInr: z.number().min(0).max(1_000_000),
  recommendedSprintInr: z.number().min(0).max(50_000_000),
  recommendedRetainerInr: z.number().min(0).max(50_000_000),
  monthlyMathSummary: z.string().trim().min(1).max(400),
  scenarios: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(100),
        mixDescription: z.string().trim().min(1).max(220),
        hoursPerWeek: z.number().min(1).max(60),
        projectedMonthlyInr: z.number().min(0).max(50_000_000),
      }),
    )
    .min(2)
    .max(4),
  pricingGuardrails: z.array(z.string().trim().min(1).max(220)).min(2).max(5),
});

export const bioCopyAiSchema = z.object({
  oneLinePitch: z.string().trim().min(1).max(240),
  consultingBios: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        copy: z.string().trim().min(1).max(700),
      }),
    )
    .min(2)
    .max(3),
  linkedinServicesBlurb: z.string().trim().min(1).max(700),
  credibilityBullets: z.array(z.string().trim().min(1).max(220)).min(2).max(5),
});

export const icpPlatformsAiSchema = z.object({
  idealBuyers: z
    .array(
      z.object({
        persona: z.string().trim().min(1).max(120),
        companyStage: z.string().trim().min(1).max(120),
        painTrigger: z.string().trim().min(1).max(240),
        searchFilterCue: z.string().trim().min(1).max(220),
      }),
    )
    .min(2)
    .max(4),
  recommendedPlatforms: z
    .array(
      z.object({
        platform: z.string().trim().min(1).max(100),
        whyItFits: z.string().trim().min(1).max(240),
        profileAngle: z.string().trim().min(1).max(240),
      }),
    )
    .min(3)
    .max(6),
  firstWeekChannels: z.array(z.string().trim().min(1).max(200)).min(2).max(5),
});

export const outreachKitAiSchema = z.object({
  warmNetworkMessages: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        message: z.string().trim().min(1).max(700),
      }),
    )
    .min(2)
    .max(3),
  coldOutreachScripts: z
    .array(
      z.object({
        channel: z.string().trim().min(1).max(80),
        message: z.string().trim().min(1).max(700),
      }),
    )
    .min(2)
    .max(3),
  discoveryCallQuestions: z.array(z.string().trim().min(1).max(220)).min(3).max(6),
  onePageSowOutline: z.object({
    title: z.string().trim().min(1).max(160),
    problemStatement: z.string().trim().min(1).max(360),
    scopeBullets: z.array(z.string().trim().min(1).max(200)).min(2).max(6),
    timelineAndTerms: z.string().trim().min(1).max(300),
  }),
});

export const safetyPlannerAiSchema = z.object({
  overallRiskLevel: z.enum(MOONLIGHT_CONFLICT_RISKS),
  guardrailsChecklist: z
    .array(
      z.object({
        area: z.string().trim().min(1).max(100),
        statusNote: z.string().trim().min(1).max(240),
        actionItem: z.string().trim().min(1).max(240),
      }),
    )
    .min(3)
    .max(6),
  weeklyTimeBlocks: z
    .array(
      z.object({
        slot: z.string().trim().min(1).max(100),
        hours: z.number().min(0.5).max(20),
        focus: z.string().trim().min(1).max(200),
      }),
    )
    .min(2)
    .max(5),
});

export type MoonlightTelemetryContext = {
  profile: {
    firstName: string;
    jobTitle: string | null;
    industry: string | null;
    currentCompany: string | null;
    city: string | null;
    yearsExperience: number | null;
    targetRole: string | null;
    primaryGoal: string | null;
    biggestChallenge: string | null;
  };
  cpiScore: number;
  scores: Record<string, number>;
  resume: {
    fileName: string;
    summary: ProfileResumeSummary;
    redactedText: string;
  } | null;
  proofs: Array<{
    title: string;
    metric: string;
    impact: string;
    polishedBullet: string;
  }>;
  latestRevenue: {
    currentCtcLakhs: number;
    marketMedianLakhs: number;
  } | null;
  completedCourses: string[];
  calibration: MoonlightCalibration;
};

export function buildMoonlightContextPromptBlock(
  ctx: MoonlightTelemetryContext,
  selectedOpportunity?: Pick<
    MoonlightOpportunity,
    | "title"
    | "category"
    | "tagline"
    | "fitRationale"
    | "estMonthlyMinInr"
    | "estMonthlyMaxInr"
    | "estHourlyInr"
    | "hoursPerWeek"
    | "conflictRisk"
  > | null,
): string {
  const sections: string[] = [];

  sections.push(
    [
      "## Member Profile & CPI Signals",
      `First name: ${ctx.profile.firstName || "Operator"}`,
      `Role: ${ctx.profile.jobTitle || "Unset"} | Industry: ${ctx.profile.industry || "Unset"} | Current company: ${ctx.profile.currentCompany || "Unset"} | City: ${ctx.profile.city || "India/Remote"} | Years exp: ${ctx.profile.yearsExperience ?? "Unset"}`,
      `Goal: ${ctx.profile.primaryGoal || "Unset"} | Challenge: ${ctx.profile.biggestChallenge || "Unset"}`,
      `CPI Score: ${ctx.cpiScore} (${Object.entries(ctx.scores)
        .map(([k, v]) => `${k}=${v}`)
        .join(", ")})`,
      ctx.latestRevenue
        ? `Comp context: Current CTC ₹${ctx.latestRevenue.currentCtcLakhs}L | Market median ₹${ctx.latestRevenue.marketMedianLakhs}L`
        : null,
      ctx.completedCourses.length
        ? `Completed Bluechip courses: ${ctx.completedCourses.join(", ")}`
        : null,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  sections.push(
    [
      "## Moonlight Calibration",
      `Weekly spare hours: ${ctx.calibration.weeklyHours} hrs/week`,
      `Monthly target extra income: ${
        ctx.calibration.monthlyTargetInr != null
          ? formatInrCompact(ctx.calibration.monthlyTargetInr)
          : "Not specified"
      }`,
      `Visibility mode: ${MOONLIGHT_VISIBILITY_META[ctx.calibration.visibilityMode].label} (${MOONLIGHT_VISIBILITY_META[ctx.calibration.visibilityMode].description})`,
      ctx.calibration.dayJobConstraints
        ? `Day-job / NDA constraints: ${ctx.calibration.dayJobConstraints}`
        : "Day-job / NDA constraints: None specified (assume standard full-time employee conflict caution)",
      ctx.calibration.preferredFormats.length
        ? `Preferred formats: ${ctx.calibration.preferredFormats
            .map((f) => MOONLIGHT_CATEGORY_META[f].label)
            .join(", ")}`
        : "Preferred formats: Open to all realistic formats",
      ctx.calibration.additionalNotes ? `Notes: ${ctx.calibration.additionalNotes}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  if (ctx.proofs.length > 0) {
    sections.push(
      [
        "## Verified Career Proofs (Achievement Vault)",
        ...ctx.proofs
          .slice(0, 8)
          .map(
            (p, idx) =>
              `${idx + 1}. ${p.title}${p.metric ? ` [${p.metric}]` : ""}: ${p.polishedBullet || p.impact}`,
          ),
      ].join("\n"),
    );
  }

  if (ctx.resume) {
    const safeExcerpt = redactResumeContactPii(ctx.resume.redactedText);
    sections.push(
      `## Saved Profile Resume (${ctx.resume.fileName})\n${formatProfileResumePromptContext(
        ctx.resume.summary,
        { redactedText: safeExcerpt, maxTextChars: 7500 },
      )}`,
    );
  } else {
    sections.push(
      "## Saved Profile Resume\nNo saved resume attached yet; rely on Profile, CPI, and Career Proofs.",
    );
  }

  if (selectedOpportunity) {
    sections.push(
      [
        "## Selected Moonlight Pathway",
        `Title: ${selectedOpportunity.title} (${MOONLIGHT_CATEGORY_META[selectedOpportunity.category].label})`,
        `Tagline: ${selectedOpportunity.tagline}`,
        `Fit rationale: ${selectedOpportunity.fitRationale}`,
        `Est. range: ${formatInrCompact(selectedOpportunity.estMonthlyMinInr)}–${formatInrCompact(selectedOpportunity.estMonthlyMaxInr)}/mo (${formatInrCompact(selectedOpportunity.estHourlyInr)}/hr @ ${selectedOpportunity.hoursPerWeek} hrs/wk) | Conflict risk: ${selectedOpportunity.conflictRisk}`,
      ].join("\n"),
    );
  }

  return sections.join("\n\n");
}

const ANTI_FABRICATION_GUARDRAIL = [
  "STRICT TRUTHFULNESS & ANTI-FABRICATION:",
  "- Base every recommendation, proof bullet, and positioning claim strictly on facts present in the member's Saved Profile Resume, Career Proofs, and Profile.",
  "- NEVER invent past companies, clients, revenues, degrees, certifications, or fake metrics.",
  "- Respect the member's visibilityMode (if stealth_b2b, prioritize private B2B delivery, warm intros, and discreet positioning instead of loud social posting) and dayJobConstraints.",
  "- Calibrate pricing in INR (₹) realistically for India/global remote buyers based on yearsExperience, city, and current compensation.",
].join("\n");

export function buildOpportunityRadarPrompts(ctx: MoonlightTelemetryContext): {
  system: string;
  prompt: string;
} {
  const system = [
    "You are Bluechip CareerOS's Moonlight Opportunity Architect.",
    "Discover 6 to 10 concrete, diverse, ethical ways this full-time professional can earn side income based on their resume, CPI signals, Career Proofs, and Moonlight Calibration.",
    "Spread recommendations across multiple categories (advisory, freelance, coaching, workshops, audits, digital_assets, writing, micro_products) rather than repeating one format.",
    "Notice how CPI scores inform delivery mode: lower Reach favors stealth B2B / warm intros / marketplaces; higher Authority/Evidence unlocks higher-ticket advisory or audits.",
    ANTI_FABRICATION_GUARDRAIL,
    "Ensure hoursPerWeek per option stays realistic against their stated weeklyHours.",
  ].join("\n\n");

  const prompt = [
    buildMoonlightContextPromptBlock(ctx),
    "",
    "Generate 6 to 10 ranked moonlighting opportunities sorted from highest resume-fit & fastest path to first income.",
  ].join("\n");

  return { system, prompt };
}

export function buildMoonlightServicePrompts(
  slug: MoonlightRunnableServiceSlug,
  ctx: MoonlightTelemetryContext,
  options?: {
    opportunity?: MoonlightOpportunity | null;
    customFocus?: string | null;
  },
): { system: string; prompt: string } {
  const serviceDirectives: Record<MoonlightRunnableServiceSlug, string> = {
    skill_audit:
      "Run a Skill Monetization Audit: rank 3 to 6 concrete skills from the member's resume by buyer willingness-to-pay, cite real resume proof for each, and identify 2 to 4 small weekend-learnable bridge gaps that unlock higher retainers.",
    offer_builder:
      "Run Offer & Package Builder: design exactly 3 crisp, productized service tiers (1. Starter Diagnostic/Audit, 2. Fixed-Scope Sprint, 3. Ongoing Retainer/Advisory) with deliverables, turnaround, buyer persona, and INR price suggestions.",
    rate_modeler:
      "Run Rate & Income Modeler: recommend realistic INR hourly, sprint, and retainer rates calibrated to their experience and CTC context, plus 2 to 4 concrete client-mix math scenarios showing how they hit their monthly target within their weekly hours.",
    bio_copy:
      "Run Side-Hustle Bio & Page Copy: write a punchy 1-line pitch, 2 to 3 consulting bio variants (short DM/profile bio, full landing/Topmate bio), a LinkedIn Services blurb respecting their visibility preference, and credibility bullets grounded strictly in real resume wins.",
    icp_platforms:
      "Run Buyer (ICP) & Platform Finder: identify 2 to 4 concrete buyer personas (title, company stage, buying trigger, exact LinkedIn/search filter cues), 3 to 6 best-fit external platforms/communities (e.g. Topmate, Flexiple, Toptal, Upwork, expert networks, startup communities), and concrete week-1 sourcing channels.",
    outreach_kit:
      "Run Outreach & Proposal Kit: produce 2 to 3 warm-network referral messages, 2 to 3 cold DM/email scripts, 3 to 6 discovery call diagnostic questions, and a 1-page Statement of Work (SOW) outline grounded in real Career Proofs and resume evidence.",
    safety_planner:
      "Run Day-Job Safety & Weekly Planner: inspect their industry, company role, visibilityMode, and dayJobConstraints to create an operational NDA/conflict/IP/moonlighting-policy checklist (3 to 6 items) plus a concrete weekly time-blocking schedule totaling their available weeklyHours. Never give binding legal or tax advice.",
  };

  const system = [
    `You are Bluechip CareerOS's Moonlight Execution Specialist (${slug}).`,
    serviceDirectives[slug],
    ANTI_FABRICATION_GUARDRAIL,
  ].join("\n\n");

  const focusNote = options?.customFocus?.trim()
    ? `\n\nAdditional member focus note for this run:\n${options.customFocus.trim()}`
    : "";

  const prompt = `${buildMoonlightContextPromptBlock(ctx, options?.opportunity ?? null)}${focusNote}`;
  return { system, prompt };
}

export function normalizeOpportunityRadarItems(
  raw: z.infer<typeof opportunityRadarAiSchema>,
  batchId: string,
): Array<Omit<MoonlightOpportunity, "id" | "createdAt">> {
  return raw.opportunities.slice(0, 10).map((item) => {
    const minInr = Math.max(0, Math.round(item.estMonthlyMinInr));
    const maxInr = Math.max(minInr, Math.round(item.estMonthlyMaxInr));
    const title = item.title.trim();
    const sprintSteps: MoonlightSprintStep[] = buildDefaultMoonlightSprintSteps(
      title,
      item.category,
    );
    return {
      batchId,
      title,
      category: item.category,
      tagline: item.tagline.trim(),
      fitRationale: item.fitRationale.trim(),
      resumeSignals: item.resumeSignals.map((s) => s.trim()).filter(Boolean),
      estMonthlyMinInr: minInr,
      estMonthlyMaxInr: maxInr,
      estHourlyInr: Math.max(0, Math.round(item.estHourlyInr)),
      hoursPerWeek: Math.max(1, Math.min(60, Math.round(item.hoursPerWeek))),
      timeToFirstRupee: item.timeToFirstRupee.trim(),
      conflictRisk: item.conflictRisk,
      visibilityFit: item.visibilityFit,
      isSaved: false,
      sprintSteps,
    };
  });
}

export function normalizeMoonlightServiceOutput(
  slug: MoonlightRunnableServiceSlug,
  raw: unknown,
): MoonlightServiceOutput {
  switch (slug) {
    case "skill_audit": {
      const parsed = skillAuditAiSchema.parse(raw) as SkillAuditOutput;
      return { slug, data: parsed };
    }
    case "offer_builder": {
      const parsed = offerBuilderAiSchema.parse(raw) as OfferBuilderOutput;
      return { slug, data: parsed };
    }
    case "rate_modeler": {
      const p = rateModelerAiSchema.parse(raw);
      const data: RateModelerOutput = {
        ...p,
        recommendedHourlyInr: Math.round(p.recommendedHourlyInr),
        recommendedSprintInr: Math.round(p.recommendedSprintInr),
        recommendedRetainerInr: Math.round(p.recommendedRetainerInr),
        scenarios: p.scenarios.map((s) => ({
          ...s,
          hoursPerWeek: Math.max(1, Math.round(s.hoursPerWeek)),
          projectedMonthlyInr: Math.round(s.projectedMonthlyInr),
        })),
      };
      return { slug, data };
    }
    case "bio_copy": {
      const parsed = bioCopyAiSchema.parse(raw) as BioCopyOutput;
      return { slug, data: parsed };
    }
    case "icp_platforms": {
      const parsed = icpPlatformsAiSchema.parse(raw) as IcpPlatformsOutput;
      return { slug, data: parsed };
    }
    case "outreach_kit": {
      const parsed = outreachKitAiSchema.parse(raw) as OutreachKitOutput;
      return { slug, data: parsed };
    }
    case "safety_planner": {
      const parsed = safetyPlannerAiSchema.parse(raw);
      const data: SafetyPlannerOutput = {
        disclaimer: DAY_JOB_SAFETY_DISCLAIMER,
        overallRiskLevel: parsed.overallRiskLevel,
        guardrailsChecklist: parsed.guardrailsChecklist,
        weeklyTimeBlocks: parsed.weeklyTimeBlocks,
      };
      return { slug, data };
    }
  }
}

export function mapDbCalibrationRow(
  row: {
    weekly_hours: number;
    monthly_target_inr: number | null;
    visibility_mode: string;
    day_job_constraints: string;
    preferred_formats: string[];
    additional_notes: string;
  } | null,
): MoonlightCalibration {
  if (!row) {
    return {
      weeklyHours: 5,
      monthlyTargetInr: null,
      visibilityMode: "balanced",
      dayJobConstraints: "",
      preferredFormats: [],
      additionalNotes: "",
    };
  }
  const vis = MOONLIGHT_VISIBILITY_MODES.includes(
    row.visibility_mode as (typeof MOONLIGHT_VISIBILITY_MODES)[number],
  )
    ? (row.visibility_mode as MoonlightCalibration["visibilityMode"])
    : "balanced";
  const formats = (row.preferred_formats ?? []).filter(
    (f): f is MoonlightCalibration["preferredFormats"][number] =>
      (MOONLIGHT_CATEGORIES as readonly string[]).includes(f),
  );
  return {
    weeklyHours: row.weekly_hours,
    monthlyTargetInr: row.monthly_target_inr,
    visibilityMode: vis,
    dayJobConstraints: row.day_job_constraints ?? "",
    preferredFormats: formats,
    additionalNotes: row.additional_notes ?? "",
  };
}

const sprintStepSchema = z.object({
  id: z.string(),
  week: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  title: z.string(),
  detail: z.string(),
  completed: z.boolean(),
});

export function mapDbOpportunityRow(row: {
  id: string;
  batch_id: string;
  title: string;
  category: string;
  tagline: string;
  fit_rationale: string;
  resume_signals: string[];
  est_monthly_min_inr: number;
  est_monthly_max_inr: number;
  est_hourly_inr: number;
  hours_per_week: number;
  time_to_first_rupee: string;
  conflict_risk: string;
  visibility_fit: string;
  is_saved: boolean;
  sprint_steps: unknown;
  created_at: string;
}): MoonlightOpportunity {
  const category = (MOONLIGHT_CATEGORIES as readonly string[]).includes(row.category)
    ? (row.category as MoonlightOpportunity["category"])
    : "advisory";
  const conflictRisk = (MOONLIGHT_CONFLICT_RISKS as readonly string[]).includes(row.conflict_risk)
    ? (row.conflict_risk as MoonlightOpportunity["conflictRisk"])
    : "low";
  const visibilityFit = (MOONLIGHT_VISIBILITY_MODES as readonly string[]).includes(
    row.visibility_fit,
  )
    ? (row.visibility_fit as MoonlightOpportunity["visibilityFit"])
    : "balanced";
  const parsedSteps = z.array(sprintStepSchema).safeParse(row.sprint_steps);
  const sprintSteps =
    parsedSteps.success && parsedSteps.data.length > 0
      ? parsedSteps.data
      : buildDefaultMoonlightSprintSteps(row.title, category);

  return {
    id: row.id,
    batchId: row.batch_id,
    title: row.title,
    category,
    tagline: row.tagline,
    fitRationale: row.fit_rationale,
    resumeSignals: row.resume_signals ?? [],
    estMonthlyMinInr: row.est_monthly_min_inr,
    estMonthlyMaxInr: row.est_monthly_max_inr,
    estHourlyInr: row.est_hourly_inr,
    hoursPerWeek: row.hours_per_week,
    timeToFirstRupee: row.time_to_first_rupee,
    conflictRisk,
    visibilityFit,
    isSaved: row.is_saved,
    sprintSteps,
    createdAt: row.created_at,
  };
}

export function mapDbServiceRunRow(row: {
  id: string;
  opportunity_id: string | null;
  service_slug: string;
  input_payload: unknown;
  output_payload: unknown;
  created_at: string;
}): MoonlightServiceRunRecord | null {
  if (!(MOONLIGHT_RUNNABLE_SERVICE_SLUGS as readonly string[]).includes(row.service_slug)) {
    return null;
  }
  return {
    id: row.id,
    opportunityId: row.opportunity_id,
    serviceSlug: row.service_slug as MoonlightRunnableServiceSlug,
    inputPayload:
      row.input_payload &&
      typeof row.input_payload === "object" &&
      !Array.isArray(row.input_payload)
        ? (row.input_payload as { [key: string]: MoonlightJsonValue })
        : {},
    outputPayload:
      row.output_payload &&
      typeof row.output_payload === "object" &&
      !Array.isArray(row.output_payload)
        ? (row.output_payload as { [key: string]: MoonlightJsonValue })
        : {},
    createdAt: row.created_at,
  };
}
