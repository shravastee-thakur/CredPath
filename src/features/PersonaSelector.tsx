import { UserCheck } from "lucide-react";
import React from "react";
import { Badge } from "../components/Badge";
import type { Persona } from "../types";

interface PersonaSelectorProps {
  personas: Persona[];
  selectedId: string;
  onSelect: (persona: Persona) => void;
}

export const PersonaSelector: React.FC<PersonaSelectorProps> = ({
  personas,
  selectedId,
  onSelect,
}) => {
  return (
    <section aria-label="Demo Personas" className="space-y-3">
      <div className="flex items-center gap-2">
        <UserCheck className="h-4 w-4 text-white" />
        <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
          1. Select a Demo Profile
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {personas.map((persona) => {
          const isSelected = persona.id === selectedId;
          return (
            <button
              key={persona.id}
              type="button"
              onClick={() => onSelect(persona)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                isSelected
                  ? "border-indigo-600 bg-green-100 ring-2 ring-indigo-600/20"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  {persona.name}
                </span>
                <Badge variant={isSelected ? "blue" : "slate"}>
                  CIBIL {persona.profile.currentScore}
                </Badge>
              </div>
              <p className="mt-1 text-xs font-medium text-indigo-700">
                {persona.tag}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {persona.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
