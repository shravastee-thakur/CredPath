import { CheckCircle2, Circle, Clock, Sparkles } from "lucide-react";
import React, { useState } from "react";
import { Badge } from "../components/Badge";
import { Card } from "../components/Card";
import type { ActionItem } from "../types";

interface ActionPlanProps {
  items: ActionItem[];
}

const IMPACT_VARIANT: Record<
  ActionItem["impact"],
  "emerald" | "blue" | "slate"
> = {
  High: "emerald",
  Medium: "blue",
  Low: "slate",
};

export const ActionPlan: React.FC<ActionPlanProps> = ({ items }) => {
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setCompletedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section aria-label="90-Day Action Plan" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-white" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
            3. Prioritized 90-Day Action Plan
          </h2>
        </div>
        <span className="text-xs text-white">Ranked by impact vs. speed</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item, idx) => {
          const isDone = Boolean(completedIds[item.id]);
          return (
            <Card
              key={item.id}
              className={`transition-all ${isDone ? "bg-yellow-50" : ""}`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="mt-0.5 shrink-0 text-indigo-600 hover:text-indigo-700"
                  aria-label={`Mark "${item.title}" as completed`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-300" />
                  )}
                </button>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-green-700">
                      STEP {idx + 1}
                    </span>
                    <Badge variant={IMPACT_VARIANT[item.impact]}>
                      {item.impact} Impact
                    </Badge>
                    <Badge variant="amber">{item.estimatedPoints}</Badge>
                  </div>

                  <h3
                    className={`text-sm font-bold text-slate-900 ${
                      isDone ? "line-through text-slate-500" : ""
                    }`}
                  >
                    {item.title}
                  </h3>

                  <p className="text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-3 pt-1 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {item.timeframe}
                    </span>
                    <span>•</span>
                    <span>{item.category}</span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
