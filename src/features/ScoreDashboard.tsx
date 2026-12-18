import { TrendingUp } from "lucide-react";
import React from "react";
import { Badge } from "../components/Badge";
import { Card } from "../components/Card";
import type {
  CreditProfile,
  HealthStatus,
  ScoreResult,
  SimulationActions,
} from "../types";
import { getScoreBand } from "../utils/calculateScore";
import { SimulatorControls } from "./SimulatorControls";

interface ScoreDashboardProps {
  profile: CreditProfile;
  simulation: SimulationActions;
  result: ScoreResult;
  onSimulationChange: (next: SimulationActions) => void;
  onReset: () => void;
}

const STATUS_BADGE: Record<
  HealthStatus,
  "emerald" | "blue" | "amber" | "rose"
> = {
  Excellent: "emerald",
  Good: "blue",
  Fair: "amber",
  Poor: "rose",
};

const STATUS_BAR: Record<HealthStatus, string> = {
  Excellent: "bg-emerald-500",
  Good: "bg-blue-500",
  Fair: "bg-amber-500",
  Poor: "bg-rose-500",
};

export const ScoreDashboard: React.FC<ScoreDashboardProps> = ({
  profile,
  simulation,
  result,
  onSimulationChange,
  onReset,
}) => {
  const currentBand = getScoreBand(result.currentScore);
  const projectedBand = getScoreBand(result.projectedScore);

  const scorePercent = ((result.projectedScore - 300) / 600) * 100;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Score Projection & Factor Breakdown */}
      <div className="space-y-6 lg:col-span-7">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Projected CIBIL Score
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="text-5xl font-extrabold tracking-tight text-slate-900">
                  {result.projectedScore}
                </span>
                {result.delta > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-bold text-emerald-700">
                    <TrendingUp className="h-4 w-4" />+{result.delta} pts
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Current:{" "}
                <strong className="text-slate-700">
                  {result.currentScore}
                </strong>{" "}
                ({currentBand.label})
                {result.delta > 0 && (
                  <>
                    {" "}
                    • Expected range:{" "}
                    <strong className="text-slate-700">
                      {result.projectedMin}–{result.projectedMax}
                    </strong>
                  </>
                )}
              </p>
            </div>

            <Badge variant={STATUS_BADGE[projectedBand.label]}>
              {projectedBand.label}
            </Badge>
          </div>

          {/* 300 - 900 Visual Scale */}
          <div className="mt-6">
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500">
              <div
                className="absolute top-0 h-full w-1.5 -translate-x-1/2 rounded-full bg-slate-900 ring-2 ring-white transition-all duration-300"
                style={{ left: `${Math.min(98, Math.max(2, scorePercent))}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
              <span>300 (Poor)</span>
              <span>650 (Fair)</span>
              <span>750 (Excellent)</span>
              <span>900</span>
            </div>
          </div>

          {/* Utilization Comparison Strip */}
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
            <div>
              <p className="text-xs text-slate-500">Current Utilization</p>
              <p className="text-lg font-bold text-slate-900">
                {result.currentUtilization}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Simulated Utilization</p>
              <p
                className={`text-lg font-bold ${
                  result.projectedUtilization <= 30
                    ? "text-emerald-600"
                    : "text-amber-600"
                }`}
              >
                {result.projectedUtilization}%
              </p>
            </div>
          </div>
        </Card>

        {/* Factor Health Breakdown */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Score Drivers (Why It&apos;s {result.currentScore})
            </h3>
            <span className="text-xs text-slate-500">
              Standard Bureau Weights
            </span>
          </div>

          <div className="space-y-4">
            {result.factors.map((factor) => (
              <div key={factor.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">
                      {factor.label}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({factor.weight}%)
                    </span>
                  </div>
                  <Badge variant={STATUS_BADGE[factor.status]}>
                    {factor.status}
                  </Badge>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      STATUS_BAR[factor.status]
                    }`}
                    style={{ width: `${factor.scorePercent}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">{factor.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right Column: Interactive What-If Simulator */}
      <div className="lg:col-span-5">
        <SimulatorControls
          profile={profile}
          simulation={simulation}
          onSimulationChange={onSimulationChange}
          onReset={onReset}
        />
      </div>
    </div>
  );
};
