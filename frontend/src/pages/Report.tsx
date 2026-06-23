import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAnalysis } from "../api/client";
import ReportCard from "../components/ReportCard";

type Finding = {
  resource: string;
  type: string;
  issue: string;
  severity: "high" | "medium" | "low";
  savings: string;
  fix: string;
};

export default function Report() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<{ cloud: string; scope: string; findings: Finding[] } | null>(null);

  useEffect(() => {
    if (id) getAnalysis(Number(id)).then(setData).catch(console.error);
  }, [id]);

  if (!data) return <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">Loading...</div>;

  const high = data.findings.filter((f: Finding) => f.severity === "high");
  const medium = data.findings.filter((f: Finding) => f.severity === "medium");
  const low = data.findings.filter((f: Finding) => f.severity === "low");

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-800">
        <button onClick={() => navigate("/")} className="text-sm text-gray-400 hover:text-white">← Back</button>
        <span className="font-bold">
          <span className="uppercase text-xs text-indigo-400 mr-2">{data.cloud}</span>
          {data.scope}
        </span>
        <span className="text-sm text-gray-500">{data.findings.length} findings</span>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "High", count: high.length, color: "text-red-400" },
            { label: "Medium", count: medium.length, color: "text-yellow-400" },
            { label: "Low", count: low.length, color: "text-green-400" },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 rounded-xl p-4 text-center">
              <div className={`text-3xl font-bold ${s.color}`}>{s.count}</div>
              <div className="text-sm text-gray-400 mt-1">{s.label} Severity</div>
            </div>
          ))}
        </div>

        {/* Findings */}
        {data.findings.length === 0 && (
          <p className="text-gray-400 text-center py-10">No issues detected. Your cloud looks healthy!</p>
        )}
        <div className="space-y-4">
          {data.findings.map((f: Finding, i: number) => <ReportCard key={i} finding={f} />)}
        </div>
      </div>
    </div>
  );
}
