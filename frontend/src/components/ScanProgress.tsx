type Step = { step: string; message: string };

const ICONS: Record<string, string> = {
  scanning: "🔍",
  analyzing: "🧠",
  optimizing: "⚙️",
  done: "✅",
};

export default function ScanProgress({ steps, error }: { steps: Step[]; error?: string }) {
  if (steps.length === 0 && !error) return null;
  return (
    <div className="mt-5 bg-gray-800/50 rounded-xl p-4 space-y-3">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Live Progress</p>
      {steps.map((s, i) => (
        <div key={i} className="flex items-start gap-3">
          <span className="text-base">{ICONS[s.step] ?? "▸"}</span>
          <div className="flex-1">
            <span className="text-sm text-gray-200">{s.message}</span>
            {i === steps.length - 1 && !error && (
              <span className="ml-2 inline-flex gap-0.5">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            )}
          </div>
        </div>
      ))}
      {error && (
        <div className="flex items-center gap-2 text-red-400 text-sm">
          <span>❌</span> {error}
        </div>
      )}
    </div>
  );
}
