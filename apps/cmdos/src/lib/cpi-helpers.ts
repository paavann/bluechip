import {
  clampScore,
  computeCpi,
  CPI_PILLARS,
  type CpiPillar,
  type PillarScores,
} from "@bluechip/shared/cpi";

export type OnboardingBaselineInput = {
  primary_goal:
    | "Get promoted"
    | "Find a new job"
    | "Get a salary raise"
    | "Build external visibility"
    | "Grow my consulting income";
  biggest_challenge:
    | "Invisible to leadership"
    | "Stuck in same role 3+ years"
    | "Job search not converting"
    | "No personal brand online"
    | "Can't negotiate my worth";
  target_timeline: "3 months" | "6 months" | "12 months";
  linkedin_status: "Active" | "Needs work" | "Not started";
  last_promotion: "Within 1 year" | "1–3 years" | "3+ years" | "Never promoted here";
};

const VALID_PILLARS = new Set<string>(CPI_PILLARS);

/** Filters and deduplicates stored pillar names to canonical CPI_PILLARS order. */
export function normalizeCheckedPillars(raw: unknown): CpiPillar[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<CpiPillar>();
  for (const item of raw) {
    if (typeof item === "string" && VALID_PILLARS.has(item)) {
      seen.add(item as CpiPillar);
    }
  }
  return CPI_PILLARS.filter((p) => seen.has(p));
}

/**
 * Computes starting 1-100 area scores directly from onboarding answers without
 * any post-average multiplier.
 */
export function computeOnboardingBaseline(d: OnboardingBaselineInput): PillarScores {
  let clarity = 5;
  let authority = 5;
  let reach = 5;
  let evidence = 5;
  let energy = 10;
  let revenue = 5;

  if (d.linkedin_status === "Active") reach = 20;
  else if (d.linkedin_status === "Needs work") reach = 10;
  else reach = 3;

  if (d.last_promotion === "Within 1 year") {
    clarity = 20;
    revenue = 18;
  } else if (d.last_promotion === "1–3 years") {
    clarity = 15;
    revenue = 12;
  } else if (d.last_promotion === "3+ years") {
    clarity = 10;
    revenue = 5;
  } else {
    clarity = 7;
    revenue = 4;
  }

  switch (d.primary_goal) {
    case "Get promoted":
      authority += 8;
      evidence += 6;
      break;
    case "Find a new job":
      clarity += 5;
      reach += 4;
      break;
    case "Get a salary raise":
      revenue += 8;
      evidence += 5;
      break;
    case "Build external visibility":
      reach += 8;
      authority += 6;
      break;
    case "Grow my consulting income":
      revenue += 10;
      authority += 5;
      break;
  }

  switch (d.biggest_challenge) {
    case "Invisible to leadership":
      authority = Math.max(2, authority - 5);
      break;
    case "Stuck in same role 3+ years":
      clarity = Math.max(2, clarity - 4);
      break;
    case "Job search not converting":
      evidence = Math.max(2, evidence - 4);
      break;
    case "No personal brand online":
      reach = Math.max(2, reach - 5);
      break;
    case "Can't negotiate my worth":
      revenue = Math.max(2, revenue - 4);
      break;
  }

  if (d.target_timeline === "3 months") energy = 22;
  else if (d.target_timeline === "6 months") energy = 16;
  else energy = 12;

  const toScale100 = (n: number) =>
    clampScore(Math.min(25, Math.max(1, Math.round(n))) * 4, 1, 100);

  return {
    clarity: toScale100(clarity),
    authority: toScale100(authority),
    reach: toScale100(reach),
    evidence: toScale100(evidence),
    energy: toScale100(energy),
    revenue: toScale100(revenue),
  };
}

/** Merges an updated 1-100 pillar score and checked-pillar marker into career_scores + plain CPI. */
export function buildUpdatedCareerScores(
  existing: (Partial<PillarScores> & { checked_pillars?: string[] | null }) | null | undefined,
  pillar: CpiPillar,
  score: number,
  options?: { markChecked?: boolean },
): {
  nextScores: PillarScores;
  nextCheckedPillars: CpiPillar[];
  cpi: number;
} {
  const nextScores: PillarScores = {
    clarity: clampScore(Number(existing?.clarity ?? 0), 0, 100),
    authority: clampScore(Number(existing?.authority ?? 0), 0, 100),
    reach: clampScore(Number(existing?.reach ?? 0), 0, 100),
    evidence: clampScore(Number(existing?.evidence ?? 0), 0, 100),
    energy: clampScore(Number(existing?.energy ?? 0), 0, 100),
    revenue: clampScore(Number(existing?.revenue ?? 0), 0, 100),
  };
  nextScores[pillar] = clampScore(score, options?.markChecked === false ? 0 : 1, 100);

  const prevChecked = normalizeCheckedPillars(existing?.checked_pillars);
  const nextCheckedPillars =
    options?.markChecked === false
      ? prevChecked
      : normalizeCheckedPillars([...prevChecked, pillar]);

  return {
    nextScores,
    nextCheckedPillars,
    cpi: computeCpi(nextScores),
  };
}

export type MilestoneProgress = {
  slug: "career-checkup" | "ninety-day-goal" | "achievement-stack";
  title: string;
  description: string;
  xp: number;
  completed: boolean;
  progressLabel: string;
  cta: "checkup" | "goal" | "evidence";
};

/** Evaluates all three Command Center foundation milestones from verified member activity. */
export function evaluateFoundationMilestones(params: {
  scores: Partial<PillarScores> | null | undefined;
  checkedPillars: readonly string[] | null | undefined;
  hasActiveGoal: boolean;
  quantifiedProofCount: number;
}): MilestoneProgress[] {
  const checkedSet = new Set(normalizeCheckedPillars(params.checkedPillars));
  const completedAreasCount = CPI_PILLARS.filter(
    (p) => checkedSet.has(p) && Number(params.scores?.[p] ?? 0) > 0,
  ).length;
  const checkupDone = completedAreasCount === CPI_PILLARS.length;
  const goalDone = params.hasActiveGoal;
  const quantifiedCount = Math.max(0, Math.trunc(params.quantifiedProofCount));
  const vaultDone = quantifiedCount >= 3;

  return [
    {
      slug: "career-checkup",
      title: "Complete Career Checkup",
      description: "Complete real checks in all six C.A.R.E.E.R. areas.",
      xp: 0,
      completed: checkupDone,
      progressLabel: `${completedAreasCount}/6 areas checked`,
      cta: "checkup",
    },
    {
      slug: "ninety-day-goal",
      title: "Define your 90-Day Goal",
      description: "Set an active North Star goal and map 3–5 measurable milestones.",
      xp: 0,
      completed: goalDone,
      progressLabel: goalDone ? "Active goal saved" : "No active goal",
      cta: "goal",
    },
    {
      slug: "achievement-stack",
      title: "Build your Achievement Vault",
      description: "Save at least three career results with real numbers.",
      xp: 0,
      completed: vaultDone,
      progressLabel: `${Math.min(3, quantifiedCount)}/3 numbered results`,
      cta: "evidence",
    },
  ];
}
