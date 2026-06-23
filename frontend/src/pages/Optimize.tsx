import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { startOptimize, getOptimizations, getOptimization } from "../api/client";
import CloudSelector from "../components/CloudSelector";
import ProgressTracker from "../components/ProgressTracker";

type RemovableItem = { resource: string; type: string; reason: string; monthly_cost: string; remove_command: string };
type ResizeItem = { resource: string; type: string; current_size: string; recommended_size: string; reason: string; savings: string; resize_command: string };
type OptimizationItem = { resource: string; type: string; method: string; description: string; savings: string; steps: string[] };
type Plan = { total_estimated_savings: string; summary: string; removable: RemovableItem[]; resize: ResizeItem[]; optimizations: OptimizationItem[] };
type Step = { step: string; message: string };
type HistoryItem = { id: number; cloud: string; scope: string; created_at: string };

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="text-xs px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 transition shrink-0"
    >
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

export default function Optimize() {
  const [cloud, setCloud] = useState("azure");
  const [scope, setScope] = useState("");
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const navigate = useNavigate();

  const cloudPlaceholder: Record<string, string> = {
    azure: "e.g. my-resource-group",
    aws: "e.g. us-east-1",
    gcp: "e.g. my-project-123",
  };

  useEffect(() => {
    getOptimizations().then(setHistory).catch(console.error);
  }, []);

  async function loadHistory(id: number) {
    const data = await getOptimization(id);
    setPlan(data.plan);
    setSteps([]);
    setError("");
  }

  function runOptimize(e: React.FormEvent) {
    e.preventDefault();
    if (!scope.trim()) return;
    setError(""); setSteps([]); setPlan(null); setRunning(true);

    const ws = startOptimize(cloud, scope.trim(), (msg) => {
      if (msg.error) { setError(msg.error as string); setRunning(false); }
      else if (msg.step === "done") {
        setPlan(msg.plan as Plan);
        setRunning(false);
        getOptimizations().then(setHistory).catch(console.error);
      } else {
        setSteps((p) => [...p, msg as unknown as Step]);
      }
    });
    ws.onerror = () => { setError("Connection failed"); setRunning(false); };
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-800">
        <button onClick={() => navigate("/")} className="text-sm text-gray-400 hover:text-white">← Dashboard</button>
        <span className="font-bold">💡 Cost Optimizer</span>
        <span />
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">

        {/* Scan form */}
        <div className="bg-gray-900 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4">Run Optimization Plan</h2>
          <form onSubmit={runOptimize} className="space-y-4">
            <CloudSelector value={cloud} onChange={(v) => { setCloud(v); setScope(""); }} />
            <input
              type="text"
              placeholder={cloudPlaceholder[cloud]}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              required
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={running}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-6 py-2.5 rounded-lg font-medium transition"
            >
              {running ? "Analyzing..." : "🚀 Run Optimization Plan"}
            </button>
          </form>
          {steps.length > 0 && <ProgressTracker steps={steps} />}
          {error && <p className="mt-4 text-red-400 text-sm">❌ {error}</p>}
        </div>

        {/* History */}
        {!plan && history.length > 0 && (
          <div>
            <h2 className="text-base font-semibold mb-3 text-gray-300">Previous Optimizations</h2>
            <div className="space-y-2">
              {history.map((h) => (
                <button key={h.id} onClick={() => loadHistory(h.id)}
                  className="w-full flex items-center justify-between bg-gray-900 hover:bg-gray-800 rounded-xl px-5 py-3 transition">
                  <span className="text-sm">
                    <span className="uppercase text-xs font-bold text-emerald-400 mr-2">{h.cloud}</span>
                    {h.scope}
                  </span>
                  <span className="text-xs text-gray-500">{new Date(h.created_at).toLocaleDateString()}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {plan && (
          <>
            {/* Savings banner */}
            <div className="bg-emerald-900/30 border border-emerald-700 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="shrink-0">
                <p className="text-sm text-emerald-400 font-medium">Total Estimated Savings</p>
                <p className="text-4xl font-bold text-emerald-300 mt-1">{plan.total_estimated_savings}</p>
              </div>
              <p className="text-sm text-gray-300">{plan.summary}</p>
            </div>

            {/* Removable */}
            {plan.removable.length > 0 && (
              <section>
                <h3 className="text-base font-semibold text-red-400 mb-3">🗑 Removable Resources ({plan.removable.length})</h3>
                <div className="space-y-3">
                  {plan.removable.map((r, i) => (
                    <div key={i} className="bg-gray-900 border border-red-900/50 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-white">{r.resource}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{r.type}</p>
                          <p className="text-sm text-gray-300 mt-2">{r.reason}</p>
                          {r.monthly_cost && <p className="text-sm text-red-400 mt-1">Wasting: {r.monthly_cost}</p>}
                        </div>
                        <span className="text-xs bg-red-900/40 text-red-300 px-2 py-1 rounded-full whitespace-nowrap shrink-0">Safe to remove</span>
                      </div>
                      {r.remove_command && (
                        <div className="mt-3 bg-gray-950 rounded-lg p-3 flex items-center justify-between gap-3">
                          <code className="text-xs text-gray-300 break-all">{r.remove_command}</code>
                          <CopyButton text={r.remove_command} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Resize */}
            {plan.resize.length > 0 && (
              <section>
                <h3 className="text-base font-semibold text-yellow-400 mb-3">⬇️ Resize Recommendations ({plan.resize.length})</h3>
                <div className="space-y-3">
                  {plan.resize.map((r, i) => (
                    <div key={i} className="bg-gray-900 border border-yellow-900/50 rounded-xl p-4">
                      <p className="font-medium text-white">{r.resource}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{r.type}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded">{r.current_size}</span>
                        <span className="text-gray-500">→</span>
                        <span className="text-xs bg-emerald-900/40 text-emerald-300 px-2 py-1 rounded">{r.recommended_size}</span>
                      </div>
                      <p className="text-sm text-gray-300 mt-2">{r.reason}</p>
                      {r.savings && <p className="text-sm text-emerald-400 mt-1">Saves: {r.savings}</p>}
                      {r.resize_command && (
                        <div className="mt-3 bg-gray-950 rounded-lg p-3 flex items-center justify-between gap-3">
                          <code className="text-xs text-gray-300 break-all">{r.resize_command}</code>
                          <CopyButton text={r.resize_command} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Optimization methods */}
            {plan.optimizations.length > 0 && (
              <section>
                <h3 className="text-base font-semibold text-blue-400 mb-3">⚙️ Optimization Methods ({plan.optimizations.length})</h3>
                <div className="space-y-3">
                  {plan.optimizations.map((o, i) => (
                    <div key={i} className="bg-gray-900 border border-blue-900/50 rounded-xl p-4">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="font-medium text-white">{o.resource}</p>
                        <span className="text-xs bg-blue-900/40 text-blue-300 px-2 py-1 rounded-full">{o.method}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{o.type}</p>
                      <p className="text-sm text-gray-300 mt-2">{o.description}</p>
                      {o.savings && <p className="text-sm text-emerald-400 mt-1">Saves: {o.savings}</p>}
                      {o.steps?.length > 0 && (
                        <ol className="mt-3 space-y-1">
                          {o.steps.map((s, j) => (
                            <li key={j} className="text-xs text-gray-400 flex gap-2">
                              <span className="text-blue-500 font-bold shrink-0">{j + 1}.</span> {s}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
