import { useState } from "react";

type Finding = {
  resource: string;
  type: string;
  issue: string;
  severity: "high" | "medium" | "low";
  savings: string;
  fix: string;
};

const severityStyle: Record<string, string> = {
  high: "bg-red-900/40 border-red-700 text-red-400",
  medium: "bg-yellow-900/40 border-yellow-700 text-yellow-400",
  low: "bg-green-900/40 border-green-700 text-green-400",
};

export default function ReportCard({ finding }: { finding: Finding }) {
  const [showFix, setShowFix] = useState<boolean>(false);

  return (
    <div className={`border rounded-xl p-5 ${severityStyle[finding.severity] ?? severityStyle.low}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-white">{finding.resource}</p>
          <p className="text-xs text-gray-400 mt-0.5">{finding.type}</p>
        </div>
        <span className="text-xs font-bold uppercase px-2 py-1 rounded-full border border-current">
          {finding.severity}
        </span>
      </div>

      <p className="mt-3 text-sm text-gray-200">{finding.issue}</p>

      {finding.savings && (
        <p className="mt-2 text-sm font-medium text-emerald-400">Savings: {finding.savings}</p>
      )}

      {finding.fix && (
        <button
          onClick={() => setShowFix((v: boolean) => !v)}
          className="mt-3 text-xs text-indigo-400 hover:text-indigo-300 underline"
        >
          {showFix ? "Hide fix" : "Show fix"}
        </button>
      )}

      {showFix && finding.fix && (
        <pre className="mt-2 bg-gray-950/60 rounded-lg p-3 text-xs text-gray-200 overflow-x-auto whitespace-pre-wrap">
          {finding.fix}
        </pre>
      )}
    </div>
  );
}
