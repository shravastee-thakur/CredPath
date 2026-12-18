import type {
  ActionItem,
  CreditProfile,
  FactorHealth,
  HealthStatus,
  ScoreResult,
  SimulationActions,
} from "../types";

export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const getScoreBand = (
  score: number,
): { label: HealthStatus; colorClass: string; bgClass: string } => {
  if (score >= 750) {
    return {
      label: "Excellent",
      colorClass: "text-emerald-600",
      bgClass: "bg-emerald-50",
    };
  }
  if (score >= 700) {
    return {
      label: "Good",
      colorClass: "text-blue-600",
      bgClass: "bg-blue-50",
    };
  }
  if (score >= 650) {
    return {
      label: "Fair",
      colorClass: "text-amber-600",
      bgClass: "bg-amber-50",
    };
  }
  return { label: "Poor", colorClass: "text-rose-600", bgClass: "bg-rose-50" };
};

const clamp = (val: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, val));

const getUtilization = (balance: number, limit: number): number => {
  if (limit <= 0) return balance > 0 ? 100 : 0;
  return Math.round((balance / limit) * 100);
};

/**
 * Maps utilization % to a normalized sub-score (0–100) reflecting non-linear bureau curves.
 * Dropping from 75% -> 28% yields a much bigger jump than 28% -> 10%.
 */
const utilizationSubScore = (util: number): number => {
  if (util <= 10) return 100;
  if (util <= 30) return 90 - ((util - 10) / 20) * 15; // 90 -> 75
  if (util <= 50) return 75 - ((util - 30) / 20) * 25; // 75 -> 50
  if (util <= 75) return 50 - ((util - 50) / 25) * 30; // 50 -> 20
  return Math.max(5, 20 - ((util - 75) / 25) * 15);
};

const evaluateFactors = (profile: CreditProfile): FactorHealth[] => {
  const util = getUtilization(profile.currentBalance, profile.totalCreditLimit);

  // 1. Payment History (35%)
  const paymentScore = clamp(100 - profile.missedPaymentsLast12M * 28, 15, 100);
  const paymentStatus: HealthStatus =
    profile.missedPaymentsLast12M === 0
      ? "Excellent"
      : profile.missedPaymentsLast12M === 1
        ? "Fair"
        : "Poor";

  // 2. Credit Utilization (30%)
  const utilScore = Math.round(utilizationSubScore(util));
  const utilStatus: HealthStatus =
    util <= 20
      ? "Excellent"
      : util <= 30
        ? "Good"
        : util <= 50
          ? "Fair"
          : "Poor";

  // 3. Credit Age (15%)
  const ageScore = clamp(
    Math.round((profile.creditAgeMonths / 60) * 100),
    15,
    100,
  );
  const ageStatus: HealthStatus =
    profile.creditAgeMonths >= 48
      ? "Excellent"
      : profile.creditAgeMonths >= 24
        ? "Good"
        : profile.creditAgeMonths >= 12
          ? "Fair"
          : "Poor";

  // 4. Credit Mix (10%)
  const mixScore = profile.hasSecuredLoan ? 88 : 55;
  const mixStatus: HealthStatus = profile.hasSecuredLoan ? "Good" : "Fair";

  // 5. Recent Inquiries (10%)
  const inqScore = clamp(100 - profile.recentInquiries6M * 18, 15, 100);
  const inqStatus: HealthStatus =
    profile.recentInquiries6M <= 1
      ? "Excellent"
      : profile.recentInquiries6M <= 2
        ? "Good"
        : profile.recentInquiries6M <= 3
          ? "Fair"
          : "Poor";

  return [
    {
      id: "paymentHistory",
      label: "Payment History",
      weight: 35,
      status: paymentStatus,
      scorePercent: paymentScore,
      summary:
        profile.missedPaymentsLast12M === 0
          ? "100% on-time payments in the last 12 months."
          : `${profile.missedPaymentsLast12M} missed payment(s) in the last 12 months.`,
    },
    {
      id: "utilization",
      label: "Credit Utilization",
      weight: 30,
      status: utilStatus,
      scorePercent: utilScore,
      summary: `Using ${util}% of your ${formatINR(profile.totalCreditLimit)} limit (ideal: <30%).`,
    },
    {
      id: "creditAge",
      label: "Credit Age",
      weight: 15,
      status: ageStatus,
      scorePercent: ageScore,
      summary: `${Math.floor(profile.creditAgeMonths / 12)}y ${
        profile.creditAgeMonths % 12
      }m average account age.`,
    },
    {
      id: "inquiries",
      label: "New Inquiries",
      weight: 10,
      status: inqStatus,
      scorePercent: inqScore,
      summary: `${profile.recentInquiries6M} hard inquiry(ies) in the last 6 months.`,
    },
    {
      id: "creditMix",
      label: "Credit Mix",
      weight: 10,
      status: mixStatus,
      scorePercent: mixScore,
      summary: profile.hasSecuredLoan
        ? "Balanced mix of secured and unsecured credit."
        : "Only unsecured credit detected (cards/personal loans).",
    },
  ];
};

const generateActionPlan = (profile: CreditProfile): ActionItem[] => {
  const actions: ActionItem[] = [];
  const util = getUtilization(profile.currentBalance, profile.totalCreditLimit);

  // Action 1: Utilization payoff (Fastest high-impact lever)
  if (util > 30) {
    const targetBalance = Math.floor(profile.totalCreditLimit * 0.28);
    const neededPaydown = Math.max(0, profile.currentBalance - targetBalance);
    actions.push({
      id: "drop-utilization",
      title: `Pay ${formatINR(neededPaydown)} before your statement generation date`,
      description: `Drops utilization from ${util}% to ~28%. Paying before the statement date—not just the due date—ensures the lower balance is reported to CIBIL.`,
      impact: "High",
      estimatedPoints: "+25 to +45 pts",
      timeframe: "30–45 days",
      category: "Utilization",
    });
  }

  // Action 2: Payment recovery / Auto-debit
  if (profile.missedPaymentsLast12M > 0) {
    actions.push({
      id: "setup-autopay",
      title:
        "Enable NACH / Auto-Debit for Total Amount Due on all EMIs & cards",
      description:
        "A 6-month streak of zero late payments starts outweighing recent delinquencies and stabilizes your 35% payment history weight.",
      impact: "High",
      estimatedPoints: "+20 to +40 pts",
      timeframe: "90–180 days",
      category: "Payment History",
    });
  }

  // Action 3: Hard Inquiry cool-off
  if (profile.recentInquiries6M >= 3) {
    actions.push({
      id: "pause-inquiries",
      title: "Pause new credit card, BNPL, and personal loan applications",
      description: `You have ${profile.recentInquiries6M} hard pulls in 6 months, which signals credit hunger to lenders. Let existing inquiries age out.`,
      impact: "Medium",
      estimatedPoints: "+10 to +18 pts",
      timeframe: "90–180 days",
      category: "Inquiries",
    });
  }

  // Action 4: Credit limit enhancement (when payment history is clean)
  if (profile.missedPaymentsLast12M === 0 && util > 25) {
    actions.push({
      id: "limit-increase",
      title: "Request a pre-approved credit limit increase (soft pull only)",
      description:
        "Raising your limit lowers your utilization ratio automatically without reducing spending. Confirm with your bank that it does not trigger a hard inquiry.",
      impact: "Medium",
      estimatedPoints: "+10 to +20 pts",
      timeframe: "30–60 days",
      category: "Utilization",
    });
  }

  // Action 5: Credit mix & age protection
  if (!profile.hasSecuredLoan) {
    actions.push({
      id: "diversify-mix",
      title: "Consider a small FD-backed credit card to diversify credit mix",
      description:
        "Adding a low-risk secured line alongside unsecured cards strengthens your credit mix (10% weight) with zero approval rejection risk.",
      impact: "Low",
      estimatedPoints: "+8 to +15 pts",
      timeframe: "60–90 days",
      category: "Credit Mix",
    });
  }

  // Fallback for already strong profiles
  if (actions.length < 3) {
    actions.push({
      id: "preserve-age",
      title: "Keep your oldest no-annual-fee credit card active",
      description:
        "Put one small recurring bill (e.g., mobile recharge) on your oldest card and auto-pay it to keep growing your credit history length.",
      impact: "Low",
      estimatedPoints: "+5 to +10 pts",
      timeframe: "Ongoing",
      category: "Credit Age",
    });
  }

  return actions;
};

export const calculateSimulation = (
  profile: CreditProfile,
  actions: SimulationActions,
): ScoreResult => {
  const currentUtilization = getUtilization(
    profile.currentBalance,
    profile.totalCreditLimit,
  );

  const projectedBalance = Math.max(
    0,
    profile.currentBalance - actions.paydownAmount,
  );
  const projectedLimit = Math.max(
    1,
    profile.totalCreditLimit + actions.limitIncreaseAmount,
  );
  const projectedUtilization = getUtilization(projectedBalance, projectedLimit);

  // 1. Utilization impact (max ~55 pts swing from 80%+ down to <10%)
  const utilSubDelta =
    utilizationSubScore(projectedUtilization) -
    utilizationSubScore(currentUtilization);
  const utilPoints = utilSubDelta * 0.62;

  // 2. On-time payment streak impact (higher recovery upside if user had missed payments)
  const missedRecoveryMultiplier =
    profile.missedPaymentsLast12M > 0 ? 4.2 : 1.8;
  const paymentPoints = Math.min(
    48,
    actions.onTimeMonths * missedRecoveryMultiplier,
  );

  // 3. Inquiry cool-off impact
  const inquiryPoints =
    actions.avoidNewInquiries && profile.recentInquiries6M > 0
      ? Math.min(20, profile.recentInquiries6M * 3.5)
      : 0;

  // 4. Credit mix impact
  const mixPoints = actions.addSecuredMix && !profile.hasSecuredLoan ? 10 : 0;

  // Diminishing returns as score approaches 900
  const rawDelta = utilPoints + paymentPoints + inquiryPoints + mixPoints;
  const headroomFactor =
    profile.currentScore > 760 ? 0.55 : profile.currentScore > 720 ? 0.78 : 1;
  const adjustedDelta = Math.round(rawDelta * headroomFactor);

  const projectedScore = clamp(profile.currentScore + adjustedDelta, 300, 900);
  const actualDelta = projectedScore - profile.currentScore;

  // Realistic bureau variance band (±7 pts when simulating changes)
  const variance = actualDelta === 0 ? 0 : 7;
  const projectedMin = clamp(projectedScore - variance, 300, 900);
  const projectedMax = clamp(projectedScore + variance, 300, 900);

  return {
    currentScore: profile.currentScore,
    projectedScore,
    projectedMin,
    projectedMax,
    delta: actualDelta,
    currentUtilization,
    projectedUtilization,
    factors: evaluateFactors(profile),
    actionPlan: generateActionPlan(profile),
  };
};
