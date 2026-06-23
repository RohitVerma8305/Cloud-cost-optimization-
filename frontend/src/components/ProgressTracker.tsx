type Step = { step: string; message: string };

export default function ProgressTracker({ steps }: { steps: Step[] }) {
  return (
    <div className="mt-5 space-y-2">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-3 text-sm">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-gray-300">{s.message}</span>
        </div>
      ))}
    </div>
  );
}
