const CLOUDS = [
  { id: "azure", label: "Azure", icon: "🔵" },
  { id: "aws", label: "AWS", icon: "🟠" },
  { id: "gcp", label: "GCP", icon: "🔴" },
];

export default function CloudSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-3">
      {CLOUDS.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(c.id)}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium border transition ${
            value === c.id
              ? "border-indigo-500 bg-indigo-600/20 text-white"
              : "border-gray-700 text-gray-400 hover:border-gray-500"
          }`}
        >
          <span>{c.icon}</span>
          {c.label}
        </button>
      ))}
    </div>
  );
}
