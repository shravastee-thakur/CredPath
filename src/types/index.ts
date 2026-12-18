export interface CreditProfile {
  currentScore: number; // 300 - 900 (CIBIL scale)
  totalCreditLimit: number; // INR
  currentBalance: number; // INR
  missedPaymentsLast12M: number; // 0 - 6
  creditAgeMonths: number; // e.g., 18
  recentInquiries6M: number; // 0 - 10
  hasSecuredLoan: boolean; // Home/Auto/FD-backed credit for credit mix
}

export interface SimulationActions {
  paydownAmount: number; // INR to pay off before statement date
  limitIncreaseAmount: number; // INR credit limit increase
  onTimeMonths: number; // 0, 3, 6, or 12 months of perfect payments
  avoidNewInquiries: boolean; // Pause new loan/card applications for 6M
  addSecuredMix: boolean; // Add FD-backed card or secured credit line
}

export type HealthStatus = "Excellent" | "Good" | "Fair" | "Poor";

export interface FactorHealth {
  id:
    | "paymentHistory"
    | "utilization"
    | "creditAge"
    | "creditMix"
    | "inquiries";
  label: string;
  weight: number; // Percentage weight (sums to 100)
  status: HealthStatus;
  scorePercent: number; // 0 - 100 for progress bar
  summary: string;
}

export interface ActionItem {
  id: string;
  title: string;
  description: string;
  impact: "High" | "Medium" | "Low";
  estimatedPoints: string;
  timeframe: string;
  category: string;
}

export interface Persona {
  id: string;
  name: string;
  tag: string;
  description: string;
  profile: CreditProfile;
  defaultSimulation: SimulationActions;
}

export interface ScoreResult {
  currentScore: number;
  projectedScore: number;
  projectedMin: number;
  projectedMax: number;
  delta: number;
  currentUtilization: number;
  projectedUtilization: number;
  factors: FactorHealth[];
  actionPlan: ActionItem[];
}
