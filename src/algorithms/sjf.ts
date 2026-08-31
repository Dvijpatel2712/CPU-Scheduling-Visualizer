// ============================================================
// SJF (Shortest Job First) Scheduling Algorithm — Non-Preemptive
// ============================================================
// Tie-breaking: Earlier arrival time wins, then lower PID.
// Non-preemptive: once a process starts, it runs to completion.
// At each scheduling decision point, pick the process with
// the shortest burst time from the ready queue.
// ============================================================

import { Process, Algorithm, AlgorithmConfig, ScheduleResult, ScheduleEvent, GanttSegment } from './types';

function runSJF(processes: Process[]): ScheduleResult {
  if (processes.length === 0) {
    return { events: [], ganttChart: [], totalTime: 0 };
  }

  const events: ScheduleEvent[] = [];
  const ganttChart: GanttSegment[] = [];
  let currentTime = 0;

  // Track remaining processes
  const remaining = processes.map(p => ({ ...p }));
  const completed = new Set<string>();
  const arrivedSet = new Set<string>();

  while (completed.size < processes.length) {
    // Emit arrival events for all processes arriving at or before currentTime
    for (const p of remaining) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime <= currentTime) {
        events.push({
          time: p.arrivalTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime})`,
        });
        arrivedSet.add(p.pid);
      }
    }

    // Find available processes (arrived and not completed)
    const available = remaining.filter(
      p => p.arrivalTime <= currentTime && !completed.has(p.pid)
    );

    if (available.length === 0) {
      // CPU idle — jump to next arrival
      const nextArrival = remaining
        .filter(p => !completed.has(p.pid))
        .reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);

      events.push({
        time: currentTime,
        type: 'CPU_IDLE',
        pid: null,
        detail: `CPU idle from ${currentTime} to ${nextArrival}`,
      });
      ganttChart.push({ pid: null, startTime: currentTime, endTime: nextArrival });
      currentTime = nextArrival;
      continue;
    }

    // Sort by burst time (shortest first), then arrival time, then PID
    available.sort((a, b) => {
      if (a.burstTime !== b.burstTime) return a.burstTime - b.burstTime;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.pid.localeCompare(b.pid, undefined, { numeric: true });
    });

    const selected = available[0];

    // Dispatch
    events.push({
      time: currentTime,
      type: 'CPU_DISPATCH',
      pid: selected.pid,
      detail: `Process ${selected.pid} dispatched to CPU (burst=${selected.burstTime})`,
    });

    // Emit arrivals for processes arriving during this burst
    const endTime = currentTime + selected.burstTime;
    for (const p of remaining) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime > currentTime && p.arrivalTime <= endTime) {
        events.push({
          time: p.arrivalTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime})`,
        });
        arrivedSet.add(p.pid);
      }
    }

    // Complete
    events.push({
      time: endTime,
      type: 'PROCESS_COMPLETE',
      pid: selected.pid,
      detail: `Process ${selected.pid} completed at time ${endTime}`,
    });

    ganttChart.push({ pid: selected.pid, startTime: currentTime, endTime });
    completed.add(selected.pid);
    currentTime = endTime;
  }

  // Sort events by time
  events.sort((a, b) => {
    if (a.time !== b.time) return a.time - b.time;
    const typeOrder: Record<string, number> = {
      'PROCESS_ARRIVE': 0,
      'PROCESS_COMPLETE': 1,
      'CPU_IDLE': 2,
      'CPU_DISPATCH': 3,
    };
    return (typeOrder[a.type] || 0) - (typeOrder[b.type] || 0);
  });

  return { events, ganttChart, totalTime: currentTime };
}

export const sjf: Algorithm = {
  name: 'Shortest Job First (SJF)',
  key: 'sjf',
  requiresPriority: false,
  requiresTimeQuantum: false,
  preemptive: false,
  description: 'At each scheduling decision, the process with the shortest burst time is selected. Non-preemptive — once started, the process runs to completion. Optimal for minimizing average waiting time among non-preemptive algorithms.',
  run: (processes: Process[], _config?: AlgorithmConfig) => runSJF(processes),
};
