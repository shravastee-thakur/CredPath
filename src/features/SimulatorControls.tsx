import { RotateCcw, ShieldAlert, SlidersHorizontal } from "lucide-react";
import React from "react";
import { Card } from "../components/Card";
import { CustomSlider } from "../components/CustomSlider";
import type { CreditProfile, SimulationActions } from "../types";
import { formatINR } from "../utils/calculateScore";

interface SimulatorControlsProps {
  profile: CreditProfile;
  simulation: SimulationActions;
  onSimulationChange: (next: SimulationActions) => void;
  onReset: () => void;
}

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({
  profile,
  simulation,
  onSimulationChange,
  onReset,
}) => {
  const updateSim = <K extends keyof SimulationActions>(
    key: K,
    value: SimulationActions[K],
  ) => {
    onSimulationChange({ ...simulation, [key]: value });
  };

  return (
    <Card className="sticky top-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">
            What-If Simulator
          </h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-500 hover:bg-orange-100 hover:text-red-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <CustomSlider
        label="Pay down card balance before statement date"
        value={simulation.paydownAmount}
        min={0}
        max={profile.currentBalance}
        step={1000}
        displayValue={formatINR(simulation.paydownAmount)}
        helperText={`Current balance: ${formatINR(profile.currentBalance)} of ${formatINR(
          profile.totalCreditLimit,
        )} limit`}
        onChange={(val) => updateSim("paydownAmount", val)}
      />

      <CustomSlider
        label="Request credit limit increase"
        value={simulation.limitIncreaseAmount}
        min={0}
        max={150000}
        step={5000}
        displayValue={`+${formatINR(simulation.limitIncreaseAmount)}`}
        helperText="Lowers utilization without changing spending"
        onChange={(val) => updateSim("limitIncreaseAmount", val)}
      />

      <CustomSlider
        label="Streak of 100% on-time payments"
        value={simulation.onTimeMonths}
        min={0}
        max={12}
        step={3}
        displayValue={`${simulation.onTimeMonths} months`}
        helperText="Builds positive payment history weight (35%)"
        onChange={(val) => updateSim("onTimeMonths", val)}
      />

      <div className="space-y-3 border-t border-slate-100 pt-4">
        <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-orange-400 p-3 hover:bg-orange-100">
          <div>
            <p className="text-sm font-medium text-slate-800">
              Pause new loan/card applications
            </p>
            <p className="text-xs text-slate-500">
              Lets {profile.recentInquiries6M} recent hard inquiry(ies) cool off
            </p>
          </div>
          <input
            type="checkbox"
            checked={simulation.avoidNewInquiries}
            onChange={(e) => updateSim("avoidNewInquiries", e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
        </label>

        {!profile.hasSecuredLoan && (
          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-orange-400 p-3 hover:bg-orange-100">
            <div>
              <p className="text-sm font-medium text-slate-800">
                Add an FD-backed secured credit line
              </p>
              <p className="text-xs text-slate-500">
                Improves credit mix (10% weight) with zero rejection risk
              </p>
            </div>
            <input
              type="checkbox"
              checked={simulation.addSecuredMix}
              onChange={(e) => updateSim("addSecuredMix", e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-amber-50/70 p-3 text-xs text-amber-800">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Model Note:</strong> Estimates use published CIBIL factor
          weights for educational simulation. Actual bureau scores depend on
          lender reporting cycles.
        </p>
      </div>
    </Card>
  );
};
