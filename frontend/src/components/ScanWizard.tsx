import { useState } from "react";
import CloudSelector from "./CloudSelector";

type Props = {
  onStart: (cloud: string, scope: string) => void;
  running: boolean;
  mode: "analyze" | "optimize";
};

const SCOPE_INFO: Record<string, { label: string; placeholder: string; hint: string }> = {
  azure: { label: "Resource Group", placeholder: "e.g. my-resource-group", hint: "Find it in Azure Portal → Resource Groups" },
  aws:   { label: "AWS Region",     placeholder: "e.g. us-east-1",         hint: "Region where your resources are deployed" },
  gcp:   { label: "GCP Project ID", placeholder: "e.g. my-project-123",    hint: "Find it in GCP Console → Project Info" },
};

export default function ScanWizard({ onStart, running, mode }: Props) {
  const [step, setStep] = useState(1);
  const [cloud, setCloud] = useState("azure");
  const [scope, setScope] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (scope.trim()) onStart(cloud, scope.trim());
  }

  const info = SCOPE_INFO[cloud];
  const accent = mode === "optimize" ? "emerald" : "indigo";

  return (
    <div className="bg-gray-900 rounded-2xl p-6">
      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-6">
        {["Select Cloud", "Enter Scope", "Run"].map((label, i) => {
          const num = i + 1;
          const active = step === num;
          const done = step > num;
          return (
            <div key={label} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 cursor-pointer`} onClick={() => !running && setStep(num)}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition
                  ${done ? `bg-${accent}-600 text-white` : active ? `bg-${accent}-500 text-white` : "bg-gray-700 text-gray-400"}`}>
                  {done ? "✓" : num}
                </div>
                <span className={`text-sm ${active ? "text-white font-medium" : "text-gray-400"}`}>{label}</span>
              </div>
              {i < 2 && <div className="w-8 h-px bg-gray-700" />}
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-gray-400">Which cloud provider do you want to {mode}?</p>
            <CloudSelector value={cloud} onChange={(v) => { setCloud(v); setScope(""); }} />
            <button type="button" onClick={() => setStep(2)}
              className={`bg-${accent}-600 hover:bg-${accent}-500 px-6 py-2.5 rounded-lg font-medium transition text-sm`}>
              Continue →
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-300">{info.label}</label>
              <p className="text-xs text-gray-500 mt-0.5">{info.hint}</p>
            </div>
            <input
              type="text"
              placeholder={info.placeholder}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              autoFocus
              className={`w-full bg-gray-800 text-white rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-${accent}-500`}
            />
            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white border border-gray-700 transition">
                ← Back
              </button>
              <button type="button" onClick={() => scope.trim() && setStep(3)} disabled={!scope.trim()}
                className={`bg-${accent}-600 hover:bg-${accent}-500 disabled:opacity-40 px-6 py-2.5 rounded-lg font-medium transition text-sm`}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-gray-800 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Cloud</span>
                <span className="font-medium uppercase text-indigo-400">{cloud}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Scope</span>
                <span className="font-medium text-white">{scope}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Mode</span>
                <span className={`font-medium text-${accent}-400 capitalize`}>{mode}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white border border-gray-700 transition">
                ← Back
              </button>
              <button type="submit" disabled={running}
                className={`flex-1 bg-${accent}-600 hover:bg-${accent}-500 disabled:opacity-50 py-2.5 rounded-lg font-medium transition text-sm flex items-center justify-center gap-2`}>
                {running ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Scanning...</>
                ) : (
                  mode === "optimize" ? "🚀 Run Optimization Plan" : "🔍 Run Analysis"
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
