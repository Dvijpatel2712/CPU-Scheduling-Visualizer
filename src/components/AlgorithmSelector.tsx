import { algorithmList } from '../algorithms';

interface AlgorithmSelectorProps {
  selectedKey: string;
  onSelect: (key: string) => void;
  timeQuantum: number;
  onTimeQuantumChange: (quantum: number) => void;
}

export function AlgorithmSelector({
  selectedKey,
  onSelect,
  timeQuantum,
  onTimeQuantumChange,
}: AlgorithmSelectorProps) {
  const selected = algorithmList.find(a => a.key === selectedKey);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {algorithmList.map(algo => (
          <button
            key={algo.key}
            onClick={() => onSelect(algo.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              selectedKey === algo.key
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            {algo.name}
          </button>
        ))}
      </div>

      {selected && (
        <p className="text-xs text-slate-400 leading-relaxed">{selected.description}</p>
      )}

      {selected?.requiresTimeQuantum && (
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Time Quantum
          </label>
          <input
            type="number"
            value={timeQuantum}
            onChange={e => onTimeQuantumChange(parseInt(e.target.value) || 1)}
            min="1"
            className="w-20 px-3 py-1.5 bg-slate-800 border border-slate-600 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      )}

      {selected?.preemptive && (
        <span className="inline-block px-2 py-0.5 bg-amber-500/10 text-amber-400 text-xs rounded-full border border-amber-500/20">
          Preemptive
        </span>
      )}
      {selected && !selected.preemptive && (
        <span className="inline-block px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-xs rounded-full border border-emerald-500/20">
          Non-Preemptive
        </span>
      )}
    </div>
  );
}
