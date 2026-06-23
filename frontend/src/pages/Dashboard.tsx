import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAnalyses, getAnalysis, startScan } from "../api/client";
import CloudSelector from "../components/CloudSelector";
import ProgressTracker from "../components/ProgressTracker";
import ReportCard from "../components/ReportCard";

type Finding = { resource: string; type: string; issue: string; severity: "high" | "medium" | "low"; savings: string; fix: string };
type Analysis = { id: number; cloud: string; scope: string; created_at: string };
type Step = { step: string; message: string };

export default function Dashboard() {
  const [history, setHistory] = useState<Analysis[]>([]);
  const [cloud, setCloud] = useState("azure");
  const [scope, setScope] = useState("");
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [error, setError] = useState("");
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const navigate = useNavigate();

  useEffect(() => { getAnalyses().then(setHistory).catch(console.error); }, []);

  function runScan(e: React.FormEvent) {
    e.preventDefault();
    if (!scope.trim()) return;
    setError(""); setSteps([]); setFindings(null); setRunning(true);

    const ws = startScan(cloud, scope.trim(), (msg) => {
      if (msg.error) { setError(msg.error as string); setRunning(false); }
      else if (msg.step === "done") {
        setFindings(msg.findings as Finding[]);
        setRunning(false);
        getAnalyses().then(setHistory).catch(console.error);
      } else setSteps((p) => [...p, msg as unknown as Step]);
    });
    ws.onerror = () => { setError("Connection failed"); setRunning(false); };
  }

  async function loadAnalysis(id: number) {
    const data = await getAnalysis(id);
    setFindings(data.findings);
    setCloud(data.cloud);
    setScope(data.scope);
    setSteps([]);
    setError("");
  }

  const cloudPlaceholder: Record<string, string> = {
    azure: "Resource Group name",
    aws: "AWS Region (e.g. us-east-1)",
    gcp: "GCP Project ID",
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-800">
        <span className="font-bold text-lg">☁️ Cloud Cost Detective</span>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/optimize")}
            className="text-sm bg-emerald-700 hover:bg-emerald-600 px-4 py-1.5 rounded-lg transition">
            💡 Optimize
          </button>
          <button onClick={() => { localStorage.removeItem("token"); navigate("/login"); }}
            className="text-sm text-gray-400 hover:text-white">Sign Out</button>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10 space-y-10">
        {/* Scan form */}
        <div className="bg-gray-900 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4">New Analysis</h2>
          <form onSubmit={runScan} className="space-y-4">
            <CloudSelector value={cloud} onChange={setCloud} />
            <input
              type="text"
              placeholder={cloudPlaceholder[cloud]}
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              required
              className="w-full bg-gray-800 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={running}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-6 py-2.5 rounded-lg font-medium transition"
            >
              {running ? "Scanning..." : "Run Analysis"}
            </button>
          </form>

          {steps.length > 0 && <ProgressTracker steps={steps} />}
          {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}
        </div>

        {/* Results */}
        {findings && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{findings.length} Issues Found</h2>
              <button onClick={() => setFindings(null)}
                className="text-xs text-gray-400 hover:text-white border border-gray-700 px-3 py-1.5 rounded-lg">
                New Scan
              </button>
            </div>
            {findings.length === 0 && (
              <p className="text-gray-400 text-center py-10">No issues detected. Your cloud looks healthy!</p>
            )}
            {findings.map((f, i) => <ReportCard key={i} finding={f} />)}
          </div>
        )}

        {/* History */}
        {!findings && history.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-3">Previous Analyses</h2>
            <div className="space-y-2">
              {history.map((a) => (
                <button key={a.id} onClick={() => loadAnalysis(a.id)}
                  className="w-full flex items-center justify-between bg-gray-900 hover:bg-gray-800 rounded-xl px-5 py-3 transition">
                  <span className="text-sm">
                    <span className="uppercase text-xs font-bold text-indigo-400 mr-2">{a.cloud}</span>
                    {a.scope}
                  </span>
                  <span className="text-xs text-gray-500">{new Date(a.created_at).toLocaleDateString()}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
