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
 * Returns zeroed starting area scores on onboarding so CPI begins at 0 until
 * the member completes real pillar checks or adds Achievement Vault entries.
 */
export function computeOnboardingBaseline(_d: OnboardingBaselineInput): PillarScores {
  return {
    clarity: 0,
    authority: 0,
    reach: 0,
    evidence: 0,
    energy: 0,
    revenue: 0,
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
