export const BRIEFING_PILLARS = [
  { key: "clarity", label: "Clarity", prompt: "rewrite one line of your career narrative today." },
  { key: "authority", label: "Authority", prompt: "ship one recruiter-signal post or POV." },
  { key: "reach", label: "Reach", prompt: "engage with three target-company decision-makers." },
  {
    key: "evidence",
    label: "Evidence",
    prompt: "quantify one win from this quarter with a hard metric.",
  },
  { key: "energy", label: "Energy", prompt: "block 25 minutes for deep, undistracted execution." },
  {
    key: "revenue",
    label: "Revenue",
    prompt: "benchmark your comp against one role on the market.",
  },
] as const;

export type BriefingPillarKey = (typeof BRIEFING_PILLARS)[number]["key"];

export const BRIEFING_ACTION_TARGETS = [
  "none",
  "jobs",
  "missions",
  "courses",
  "resume_studio",
  "ai_strategist",
  "goal_modal",
  "proof_modal",
  "weekly_review_modal",
  "engine_clarity",
  "engine_authority",
  "engine_reach",
  "engine_evidence",
  "engine_energy",
  "engine_revenue",
] as const;

export type BriefingActionTarget = (typeof BRIEFING_ACTION_TARGETS)[number];

export type BriefingActionMeta =
  | {
      kind: "route";
      to: "/jobs" | "/missions" | "/courses" | "/resume-studio" | "/ai/$slug";
      params?: { slug: "career-strategist" };
      defaultLabel: string;
    }
  | {
      kind: "modal";
      modal: "goal" | "proof" | "weekly_review";
      defaultLabel: string;
    }
  | {
      kind: "engine";
      pillar: BriefingPillarKey;
      defaultLabel: string;
    };

export const BRIEFING_ACTION_METADATA: Record<
  Exclude<BriefingActionTarget, "none">,
  BriefingActionMeta
> = {
  jobs: { kind: "route", to: "/jobs", defaultLabel: "Open Job Tracker" },
  missions: { kind: "route", to: "/missions", defaultLabel: "Open Missions" },
  courses: { kind: "route", to: "/courses", defaultLabel: "Continue Learning" },
  resume_studio: { kind: "route", to: "/resume-studio", defaultLabel: "Open Resume Studio" },
  ai_strategist: {
    kind: "route",
    to: "/ai/$slug",
    params: { slug: "career-strategist" },
    defaultLabel: "Open AI Strategist",
  },
  goal_modal: { kind: "modal", modal: "goal", defaultLabel: "Update 90-Day Goal" },
  proof_modal: { kind: "modal", modal: "proof", defaultLabel: "Add Career Proof" },
  weekly_review_modal: {
    kind: "modal",
    modal: "weekly_review",
    defaultLabel: "Open Weekly Review",
  },
  engine_clarity: { kind: "engine", pillar: "clarity", defaultLabel: "Run Clarity Checkup" },
  engine_authority: { kind: "engine", pillar: "authority", defaultLabel: "Run Authority Checkup" },
  engine_reach: { kind: "engine", pillar: "reach", defaultLabel: "Run Reach Checkup" },
  engine_evidence: { kind: "engine", pillar: "evidence", defaultLabel: "Run Evidence Checkup" },
  engine_energy: { kind: "engine", pillar: "energy", defaultLabel: "Run Energy Checkup" },
  engine_revenue: { kind: "engine", pillar: "revenue", defaultLabel: "Run Revenue Checkup" },
};

export type NormalizedBriefingAction = {
  target: BriefingActionTarget;
  label: string | null;
};

export type BriefingPayload = {
  focusToday: string;
  focusAction: NormalizedBriefingAction;
  whereYouStand: string;
  edgeThisWeek: string;
  edgeAction: NormalizedBriefingAction;
  closer: string;
  strategistHeadline: string;
  strategistNextStep: string;
};

export type BriefingTelemetrySnapshot = {
  istDate: string;
  dayNumber: number;
  totalGoalDays: number | null;
  weeksLeft: number | null;
  profile: {
    firstName: string;
    jobTitle: string | null;
    industry: string | null;
    targetRole: string | null;
    primaryGoal: string | null;
    biggestChallenge: string | null;
    targetTimeline: string | null;
    linkedinStatus: string | null;
    lastPromotion: string | null;
    yearsExperience: number | null;
    streakDays: number;
    cpiScore: number;
  };
  scores: Record<BriefingPillarKey, number>;
  checkedPillars: BriefingPillarKey[];
  weakestPillar: {
    key: BriefingPillarKey;
    label: string;
    score: number;
    checked: boolean;
  };
  goal: {
    title: string;
    targetRole: string | null;
    targetDate: string;
    progress: number;
    totalMilestones: number;
    completedMilestones: number;
    overdueMilestones: number;
    nextMilestoneTitle: string | null;
    nextMilestoneTargetDate: string | null;
  } | null;
  jobs: {
    total: number;
    stageCounts: {
      saved: number;
      applied: number;
      interview: number;
      offer: number;
    };
    overdueFollowUps: Array<{
      company: string;
      role: string;
      stage: string;
      followUpDate: string;
    }>;
    activeInterviews: Array<{
      company: string;
      role: string;
    }>;
  };
  weeklyReview: {
    weekStart: string;
    movedForward: string;
    blockers: string;
    nextPriority: string;
  } | null;
  proofs: {
    totalCount: number;
    quantifiedCount: number;
    latestTitles: string[];
  };
  activity: {
    dailyMissionsCompletedToday: number;
    dailyMissionsTotal: number;
    goalActionsCompletedToday: number;
    coursesInProgress: number;
    coursesCompleted: number;
  };
};

export type BriefingResponse =
  | {
      kind: "onboarding_required";
    }
  | {
      kind: "ready";
      istDate: string;
      dayNumber: number;
      totalGoalDays: number | null;
      source: "ai" | "fallback";
      payload: BriefingPayload;
    };

const VALID_TARGET_SET = new Set<string>(BRIEFING_ACTION_TARGETS);

function clampLine(text: string, maxLength: number): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, Math.max(0, maxLength - 3)).trimEnd()}...`;
}

/** Validates and normalizes an AI-proposed action target strictly against the internal allowlist. */
export function normalizeBriefingAction(
  rawTarget: unknown,
  rawLabel?: unknown,
): NormalizedBriefingAction {
  const candidate = typeof rawTarget === "string" ? rawTarget.trim().toLowerCase() : "";
  if (!candidate || candidate === "none" || !VALID_TARGET_SET.has(candidate)) {
    return { target: "none", label: null };
  }
  const target = candidate as Exclude<BriefingActionTarget, "none">;
  const meta = BRIEFING_ACTION_METADATA[target];
  const labelText = typeof rawLabel === "string" ? clampLine(rawLabel, 48) : "";
  return {
    target,
    label: labelText || meta.defaultLabel,
  };
}

const EDGE_FALLBACK_MAP: Record<
  string,
  Record<string, { text: string; action: BriefingActionTarget }>
> = {
  "Get promoted": {
    "Invisible to leadership": {
      text: "Your biggest lever right now is internal visibility. Book one stakeholder coffee this week.",
      action: "engine_reach",
    },
    "Stuck in same role 3+ years": {
      text: "You need a forcing function. Draft a one-page promotion case and share it with your manager this week.",
      action: "proof_modal",
    },
    "Job search not converting": {
      text: "Promotion is your fastest path. Audit your last 3 wins and turn each into a leadership story.",
      action: "proof_modal",
    },
    "No personal brand online": {
      text: "Decision-makers Google you before they sponsor you. Publish one POV post about your domain this week.",
      action: "engine_authority",
    },
    "Can't negotiate my worth": {
      text: "Document one revenue or cost win each day for 7 days. That's your promotion case.",
      action: "proof_modal",
    },
  },
  "Find a new job": {
    "Invisible to leadership": {
      text: "Cold-apply is the slow path. Activate 5 weak ties on LinkedIn for warm intros this week.",
      action: "engine_reach",
    },
    "Stuck in same role 3+ years": {
      text: "Reframe tenure as depth. Translate your last 3 years into 3 quantified outcomes recruiters care about.",
      action: "resume_studio",
    },
    "Job search not converting": {
      text: "Stop spraying applications. Tailor your resume around quantified outcomes before your next apply.",
      action: "resume_studio",
    },
    "No personal brand online": {
      text: "Recruiters Google your name. Refresh your positioning and headline around target outcomes this week.",
      action: "engine_clarity",
    },
    "Can't negotiate my worth": {
      text: "Pull 3 compensation benchmarks for your target role before your next interview loop.",
      action: "engine_revenue",
    },
  },
  "Get a salary raise": {
    "Invisible to leadership": {
      text: "Raises follow visibility. Send a crisp weekly win-update note to your manager this week.",
      action: "weekly_review_modal",
    },
    "Stuck in same role 3+ years": {
      text: "Raises require new scope. Pitch one high-leverage stretch initiative to your manager this week.",
      action: "goal_modal",
    },
    "Job search not converting": {
      text: "External market signal is your strongest lever. Add 2 target roles to your pipeline this week.",
      action: "jobs",
    },
    "No personal brand online": {
      text: "External pull raises your internal price. Sharpen your market positioning this week.",
      action: "engine_authority",
    },
    "Can't negotiate my worth": {
      text: "Map 5 comparable roles and compensation bands. Bring market data, not feelings, to the table.",
      action: "engine_revenue",
    },
  },
  "Build external visibility": {
    "Invisible to leadership": {
      text: "Start where friction is lowest — external. Publish 3 short domain POVs this week.",
      action: "engine_authority",
    },
    "Stuck in same role 3+ years": {
      text: "Pick one niche problem and own it publicly. Ship sharp insights consistently this week.",
      action: "engine_clarity",
    },
    "Job search not converting": {
      text: "Inbound beats outbound. Sharpen your positioning so target decision-makers find you.",
      action: "engine_reach",
    },
    "No personal brand online": {
      text: "Pick one platform, one core angle, and one cadence — ship consistently for 7 days straight.",
      action: "engine_authority",
    },
    "Can't negotiate my worth": {
      text: "Public proof raises your floor. Capture one quantified win and turn it into an authority asset.",
      action: "proof_modal",
    },
  },
  "Grow my consulting income": {
    "Invisible to leadership": {
      text: "Visibility is your distribution channel. Share one anonymized client outcome this week.",
      action: "engine_authority",
    },
    "Stuck in same role 3+ years": {
      text: "You have the depth. Package your sharpest expertise into one clear outcome-led offer this week.",
      action: "engine_clarity",
    },
    "Job search not converting": {
      text: "Stop selling hours and start selling measurable outcomes. Quantify 3 client results this week.",
      action: "proof_modal",
    },
    "No personal brand online": {
      text: "Buyers search you before they DM. Publish one clear case-study takeaway this week.",
      action: "engine_authority",
    },
    "Can't negotiate my worth": {
      text: "Benchmark your rate against value delivered and raise your anchor by 20% on the next proposal.",
      action: "engine_revenue",
    },
  },
};

function engineTargetForPillar(pillar: BriefingPillarKey): BriefingActionTarget {
  return `engine_${pillar}` as BriefingActionTarget;
}

/** Builds a deterministic, signal-aware fallback briefing from real telemetry (never cached as AI output). */
export function buildDeterministicBriefingFallback(
  snapshot: BriefingTelemetrySnapshot,
): BriefingPayload {
  const firstName = snapshot.profile.firstName || "Operator";
  const weakest = snapshot.weakestPillar;
  const pillarMeta =
    BRIEFING_PILLARS.find((pillar) => pillar.key === weakest.key) ?? BRIEFING_PILLARS[0];

  // 1. Focus today: prioritize real urgency (overdue follow-ups -> interviews -> overdue milestones -> missing goal -> proofs -> weakest pillar)
  let focusToday: string;
  let focusTarget: BriefingActionTarget;

  if (snapshot.jobs.overdueFollowUps.length > 0) {
    const first = snapshot.jobs.overdueFollowUps[0]!;
    const extra = snapshot.jobs.overdueFollowUps.length - 1;
    focusToday =
      extra > 0
        ? `Follow up on ${first.company} (${first.role}) and ${extra} other overdue pipeline role${extra === 1 ? "" : "s"} due on or before ${snapshot.istDate}.`
        : `Follow up on ${first.company} (${first.role}) — your follow-up date (${first.followUpDate}) is due.`;
    focusTarget = "jobs";
  } else if (snapshot.jobs.activeInterviews.length > 0) {
    const first = snapshot.jobs.activeInterviews[0]!;
    focusToday = `You have ${snapshot.jobs.activeInterviews.length} active interview loop${snapshot.jobs.activeInterviews.length === 1 ? "" : "s"} led by ${first.company} (${first.role}) — lock your impact stories and next-step prep today.`;
    focusTarget = "jobs";
  } else if (snapshot.goal && snapshot.goal.overdueMilestones > 0) {
    focusToday = `${snapshot.goal.overdueMilestones} milestone${snapshot.goal.overdueMilestones === 1 ? "" : "s"} on "${snapshot.goal.title}" ${snapshot.goal.overdueMilestones === 1 ? "is" : "are"} past target date — clear or re-date "${snapshot.goal.nextMilestoneTitle ?? "your next milestone"}" today.`;
    focusTarget = "goal_modal";
  } else if (!snapshot.goal) {
    focusToday =
      "Lock in your active 90-day North Star goal and 3 concrete milestones so every daily action compounds toward one target.";
    focusTarget = "goal_modal";
  } else if (snapshot.proofs.quantifiedCount < 3) {
    focusToday = `You have ${snapshot.proofs.quantifiedCount}/3 quantified wins in your Achievement Vault — document one measurable outcome today to strengthen your Evidence signal.`;
    focusTarget = "proof_modal";
  } else {
    focusToday = `Your ${weakest.label} score is ${weakest.score}/100 (${weakest.checked ? "your lowest pillar" : "not yet assessed"}) — ${pillarMeta.prompt}`;
    focusTarget = engineTargetForPillar(weakest.key);
  }

  // 2. Where you stand: real trajectory + pipeline + CPI
  const standParts: string[] = [
    `CPI ${snapshot.profile.cpiScore}/100`,
    `Day ${snapshot.dayNumber}`,
  ];
  if (snapshot.profile.primaryGoal) {
    standParts.push(
      snapshot.weeksLeft !== null
        ? `${snapshot.profile.primaryGoal} (${snapshot.weeksLeft}w left)`
        : snapshot.profile.primaryGoal,
    );
  }
  if (snapshot.jobs.total > 0) {
    standParts.push(
      `${snapshot.jobs.stageCounts.applied} applied, ${snapshot.jobs.stageCounts.interview} in interview`,
    );
  }
  if (snapshot.goal) {
    standParts.push(
      `Goal progress ${snapshot.goal.completedMilestones}/${snapshot.goal.totalMilestones} milestones`,
    );
  }
  const whereYouStand = `${standParts.join(" · ")}.`;

  // 3. Edge this week: weekly review blocker/priority -> goal milestone -> EDGE_FALLBACK_MAP
  let edgeThisWeek: string;
  let edgeTarget: BriefingActionTarget;

  if (snapshot.weeklyReview?.blockers.trim()) {
    edgeThisWeek = `Your latest weekly review flagged a blocker: "${clampLine(snapshot.weeklyReview.blockers, 120)}". Clear the smallest piece of that friction first this week.`;
    edgeTarget = "weekly_review_modal";
  } else if (snapshot.weeklyReview?.nextPriority.trim()) {
    edgeThisWeek = `Stay locked on the priority you named in your weekly review: "${clampLine(snapshot.weeklyReview.nextPriority, 120)}".`;
    edgeTarget = "weekly_review_modal";
  } else if (snapshot.goal?.nextMilestoneTitle) {
    edgeThisWeek = `Next milestone on "${clampLine(snapshot.goal.title, 60)}": ${clampLine(snapshot.goal.nextMilestoneTitle, 110)}.`;
    edgeTarget = "goal_modal";
  } else {
    const mapped =
      snapshot.profile.primaryGoal && snapshot.profile.biggestChallenge
        ? EDGE_FALLBACK_MAP[snapshot.profile.primaryGoal]?.[snapshot.profile.biggestChallenge]
        : undefined;
    edgeThisWeek =
      mapped?.text ??
      "Pick your lowest C.A.R.E.E.R. lever and run it consistently for 7 days. Compounding beats variety every time.";
    edgeTarget = mapped?.action ?? engineTargetForPillar(weakest.key);
  }

  // 4. Closer: grounded in today's IST completions & streak
  const completedToday =
    snapshot.activity.dailyMissionsCompletedToday + snapshot.activity.goalActionsCompletedToday;
  const closer =
    completedToday > 0
      ? `You've logged ${completedToday} action${completedToday === 1 ? "" : "s"} today (${snapshot.profile.streakDays}-day streak) — keep the momentum compounding, ${firstName}.`
      : `Nothing shipped yet today, ${firstName}. Complete one high-signal move to protect your ${snapshot.profile.streakDays}-day streak.`;

  // 5. Unified AI Strategist card lines
  const goalSummary = snapshot.profile.primaryGoal
    ? snapshot.profile.primaryGoal.toLowerCase()
    : "your next career leap";
  const strategistHeadline =
    snapshot.weeksLeft !== null
      ? `CPI is ${snapshot.profile.cpiScore} with ${weakest.label} at ${weakest.score} — ${snapshot.weeksLeft} weeks on the clock for ${goalSummary}.`
      : `CPI is ${snapshot.profile.cpiScore} with ${weakest.label} at ${weakest.score} — lock a timeline to pace ${goalSummary}.`;

  return {
    focusToday,
    focusAction: normalizeBriefingAction(focusTarget),
    whereYouStand,
    edgeThisWeek,
    edgeAction: normalizeBriefingAction(edgeTarget),
    closer,
    strategistHeadline,
    strategistNextStep: clampLine(focusToday, 180),
  };
}
