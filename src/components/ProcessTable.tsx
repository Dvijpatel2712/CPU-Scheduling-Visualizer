import { Process } from '../algorithms/types';
import { getProcessColor } from '../utils/colors';

interface ProcessTableProps {
  processes: Process[];
  onDelete: (pid: string) => void;
  showPriority: boolean;
}

export function ProcessTable({ processes, onDelete, showPriority }: ProcessTableProps) {
  if (processes.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        No processes added yet. Add processes above or load a preset.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-700">
            <th className="text-left py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">PID</th>
            <th className="text-left py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Arrival</th>
            <th className="text-left py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Burst</th>
            {showPriority && (
              <th className="text-left py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Priority</th>
            )}
            <th className="text-right py-2 px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Action</th>
          </tr>
        </thead>
        <tbody>
          {processes.map(p => (
            <tr key={p.pid} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
              <td className="py-2 px-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: getProcessColor(p.pid) }}
                  />
                  <span className="font-mono font-medium text-white">{p.pid}</span>
                </div>
              </td>
              <td className="py-2 px-3 font-mono text-slate-300">{p.arrivalTime}</td>
              <td className="py-2 px-3 font-mono text-slate-300">{p.burstTime}</td>
              {showPriority && (
                <td className="py-2 px-3 font-mono text-slate-300">{p.priority ?? '—'}</td>
              )}
              <td className="py-2 px-3 text-right">
                <button
                  onClick={() => onDelete(p.pid)}
                  className="text-slate-500 hover:text-red-400 transition-colors text-xs"
                >
                  ✕ Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
