// ============================================================
// Metrics Computation
// ============================================================

import { ProcessMetrics, OverallMetrics, SimulationSnapshot, ScheduleResult } from '../algorithms/types';

export function computeProcessMetrics(snapshot: SimulationSnapshot): ProcessMetrics[] {
  const metrics: ProcessMetrics[] = [];

  for (const [pid, state] of Object.entries(snapshot.processStates)) {
    if (state.state === 'COMPLETED' && state.completionTime !== undefined) {
      const turnaroundTime = state.completionTime - state.arrivalTime;
      const waitingTime = turnaroundTime - state.burstTime;
      const responseTime = (state.firstDispatchTime ?? state.arrivalTime) - state.arrivalTime;

      metrics.push({
        pid,
        arrivalTime: state.arrivalTime,
        burstTime: state.burstTime,
        completionTime: state.completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });
    }
  }

  // Sort by PID
  metrics.sort((a, b) => a.pid.localeCompare(b.pid, undefined, { numeric: true }));

  return metrics;
}

export function computeOverallMetrics(
  processMetrics: ProcessMetrics[],
  result: ScheduleResult
): OverallMetrics | null {
  if (processMetrics.length === 0) return null;

  const totalBusyTime = result.ganttChart
    .filter(seg => seg.pid !== null)
    .reduce((sum, seg) => sum + (seg.endTime - seg.startTime), 0);

  const totalTime = result.totalTime;

  return {
    cpuUtilization: totalTime > 0 ? (totalBusyTime / totalTime) * 100 : 0,
    throughput: totalTime > 0 ? processMetrics.length / totalTime : 0,
    avgTurnaroundTime: processMetrics.reduce((s, m) => s + m.turnaroundTime, 0) / processMetrics.length,
    avgWaitingTime: processMetrics.reduce((s, m) => s + m.waitingTime, 0) / processMetrics.length,
    avgResponseTime: processMetrics.reduce((s, m) => s + m.responseTime, 0) / processMetrics.length,
  };
}
