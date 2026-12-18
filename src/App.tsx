import { ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { DEMO_PERSONAS } from "./data/personas";
import { ActionPlan } from "./features/ActionPlan";
import { PersonaSelector } from "./features/PersonaSelector";
import { ScoreDashboard } from "./features/ScoreDashboard";
import type { Persona, SimulationActions } from "./types";
import { calculateSimulation } from "./utils/calculateScore";

const ZERO_SIMULATION: SimulationActions = {
  paydownAmount: 0,
  limitIncreaseAmount: 0,
  onTimeMonths: 0,
  avoidNewInquiries: false,
  addSecuredMix: false,
};

export function App() {
  const [selectedPersona, setSelectedPersona] = useState<Persona>(
    DEMO_PERSONAS[0],
  );
  const [simulation, setSimulation] = useState<SimulationActions>(
    DEMO_PERSONAS[0].defaultSimulation,
  );

  const handleSelectPersona = (persona: Persona) => {
    setSelectedPersona(persona);
    setSimulation(persona.defaultSimulation);
  };

  const result = useMemo(
    () => calculateSimulation(selectedPersona.profile, simulation),
    [selectedPersona, simulation],
  );

  return (
    <div className="min-h-screen bg-[#007DCC] text-slate-900">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                CredPath
              </h1>
              <p className="text-xs text-slate-500">
                Interactive Credit Score Simulator &amp; 90-Day Planner
              </p>
            </div>
          </div>

          <span className="hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 sm:inline-block">
            CIBIL 300–900 Model
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <PersonaSelector
          personas={DEMO_PERSONAS}
          selectedId={selectedPersona.id}
          onSelect={handleSelectPersona}
        />

        <section
          aria-label="Score Dashboard and Simulator"
          className="space-y-3"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
            2. Diagnose &amp; Simulate Impact
          </h2>
          <ScoreDashboard
            profile={selectedPersona.profile}
            simulation={simulation}
            result={result}
            onSimulationChange={setSimulation}
            onReset={() => setSimulation(ZERO_SIMULATION)}
          />
        </section>

        <ActionPlan key={selectedPersona.id} items={result.actionPlan} />
      </main>
    </div>
  );
}

export default App;
