import { ProcessMetrics, OverallMetrics } from '../algorithms/types';
import { getProcessColor } from '../utils/colors';

interface MetricsPanelProps {
  processMetrics: ProcessMetrics[];
  overallMetrics: OverallMetrics | null;
  totalProcesses: number;
}

export function MetricsPanel({ processMetrics, overallMetrics, totalProcesses }: MetricsPanelProps) {
  if (processMetrics.length === 0) {
    return (
      <div className="text-center py-6 text-slate-500 text-sm">
        Metrics will appear as processes complete during simulation.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Per-process metrics table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left py-2 px-2 text-[10px] font-medium text-slate-400 uppercase tracking-wider">PID</th>
              <th className="text-right py-2 px-2 text-[10px] font-medium text-slate-400 uppercase tracking-wider">Arrival</th>
              <th className="text-right py-2 px-2 text-[10px] font-medium text-slate-400 uppercase tracking-wider">Burst</th>
              <th className="text-right py-2 px-2 text-[10px] font-medium text-slate-400 uppercase tracking-wider">Completion</th>
              <th className="text-right py-2 px-2 text-[10px] font-medium text-slate-400 uppercase tracking-wider">Turnaround</th>
              <th className="text-right py-2 px-2 text-[10px] font-medium text-slate-400 uppercase tracking-wider">Waiting</th>
              <th className="text-right py-2 px-2 text-[10px] font-medium text-slate-400 uppercase tracking-wider">Response</th>
            </tr>
          </thead>
          <tbody>
            {processMetrics.map(m => (
              <tr key={m.pid} className="border-b border-slate-800/50">
                <td className="py-1.5 px-2">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: getProcessColor(m.pid) }}
                    />
                    <span className="font-mono font-medium text-white text-xs">{m.pid}</span>
                  </div>
                </td>
                <td className="py-1.5 px-2 text-right font-mono text-slate-300 text-xs">{m.arrivalTime}</td>
                <td className="py-1.5 px-2 text-right font-mono text-slate-300 text-xs">{m.burstTime}</td>
                <td className="py-1.5 px-2 text-right font-mono text-emerald-400 text-xs">{m.completionTime}</td>
                <td className="py-1.5 px-2 text-right font-mono text-blue-400 text-xs">{m.turnaroundTime}</td>
                <td className="py-1.5 px-2 text-right font-mono text-amber-400 text-xs">{m.waitingTime}</td>
                <td className="py-1.5 px-2 text-right font-mono text-purple-400 text-xs">{m.responseTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Progress indicator */}
      <div className="text-xs text-slate-500">
        {processMetrics.length} of {totalProcesses} processes completed
      </div>

      {/* Overall metrics */}
      {overallMetrics && processMetrics.length === totalProcesses && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <MetricCard
            label="CPU Utilization"
            value={`${overallMetrics.cpuUtilization.toFixed(1)}%`}
            color="text-emerald-400"
          />
          <MetricCard
            label="Throughput"
            value={`${overallMetrics.throughput.toFixed(3)}`}
            color="text-blue-400"
            subtitle="proc/unit"
          />
          <MetricCard
            label="Avg Turnaround"
            value={overallMetrics.avgTurnaroundTime.toFixed(2)}
            color="text-blue-400"
          />
          <MetricCard
            label="Avg Waiting"
            value={overallMetrics.avgWaitingTime.toFixed(2)}
            color="text-amber-400"
          />
          <MetricCard
            label="Avg Response"
            value={overallMetrics.avgResponseTime.toFixed(2)}
            color="text-purple-400"
          />
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
  subtitle,
}: {
  label: string;
  value: string;
  color: string;
  subtitle?: string;
}) {
  return (
    <div className="bg-slate-800/50 rounded-lg p-2.5 border border-slate-700/50">
      <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">{label}</div>
      <div className={`text-lg font-mono font-bold ${color}`}>{value}</div>
      {subtitle && <div className="text-[10px] text-slate-600">{subtitle}</div>}
    </div>
  );
}
