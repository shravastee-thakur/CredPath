import type { Persona } from "../types";

export const DEMO_PERSONAS: Persona[] = [
  {
    id: "high-util",
    name: "Aarav",
    tag: "High-Utilization Starter",
    description:
      "Never misses a bill, but regularly uses 74% of his credit limit.",
    profile: {
      currentScore: 672,
      totalCreditLimit: 100000,
      currentBalance: 74000,
      missedPaymentsLast12M: 0,
      creditAgeMonths: 16,
      recentInquiries6M: 2,
      hasSecuredLoan: false,
    },
    defaultSimulation: {
      paydownAmount: 45000,
      limitIncreaseAmount: 0,
      onTimeMonths: 3,
      avoidNewInquiries: true,
      addSecuredMix: false,
    },
  },
  {
    id: "missed-emi",
    name: "Priya",
    tag: "Missed-EMI Recovery",
    description: "Two late payments in the last year dragged her score down.",
    profile: {
      currentScore: 608,
      totalCreditLimit: 250000,
      currentBalance: 115000,
      missedPaymentsLast12M: 2,
      creditAgeMonths: 42,
      recentInquiries6M: 1,
      hasSecuredLoan: true,
    },
    defaultSimulation: {
      paydownAmount: 45000,
      limitIncreaseAmount: 0,
      onTimeMonths: 6,
      avoidNewInquiries: true,
      addSecuredMix: false,
    },
  },
  {
    id: "thin-file",
    name: "Rohan",
    tag: "Thin-File & Inquiry Heavy",
    description: "Short credit history with 5 recent card/BNPL hard inquiries.",
    profile: {
      currentScore: 694,
      totalCreditLimit: 60000,
      currentBalance: 18000,
      missedPaymentsLast12M: 0,
      creditAgeMonths: 8,
      recentInquiries6M: 5,
      hasSecuredLoan: false,
    },
    defaultSimulation: {
      paydownAmount: 6000,
      limitIncreaseAmount: 40000,
      onTimeMonths: 6,
      avoidNewInquiries: true,
      addSecuredMix: true,
    },
  },
];
