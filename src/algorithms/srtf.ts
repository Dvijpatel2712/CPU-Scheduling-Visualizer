// ============================================================
// SRTF (Shortest Remaining Time First) Scheduling Algorithm
// ============================================================
// Preemptive version of SJF. At each time unit, the process
// with the shortest remaining time runs. If a new process
// arrives with a shorter remaining time than the current one,
// the current process is preempted.
//
// Tie-breaking: Earlier arrival time wins, then lower PID.
// ============================================================

import { Process, Algorithm, AlgorithmConfig, ScheduleResult, ScheduleEvent, GanttSegment } from './types';

function runSRTF(processes: Process[]): ScheduleResult {
  if (processes.length === 0) {
    return { events: [], ganttChart: [], totalTime: 0 };
  }

  const events: ScheduleEvent[] = [];
  const ganttChart: GanttSegment[] = [];

  // Track remaining burst time for each process
  const remainingTime: Record<string, number> = {};
  for (const p of processes) {
    remainingTime[p.pid] = p.burstTime;
  }

  const completed = new Set<string>();
  const arrivedSet = new Set<string>();
  let currentTime = 0;
  let runningPid: string | null = null;
  let currentSegmentStart = 0;

  // Find the last time any event matters
  const maxTime = processes.reduce(
    (max, p) => Math.max(max, p.arrivalTime + p.burstTime),
    0
  ) + processes.reduce((sum, p) => sum + p.burstTime, 0);

  while (completed.size < processes.length) {
    // Emit arrival events for processes arriving at currentTime
    for (const p of processes) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime === currentTime) {
        events.push({
          time: currentTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime})`,
        });
        arrivedSet.add(p.pid);
      }
    }

    // Find available processes (arrived, not completed)
    const available = processes.filter(
      p => p.arrivalTime <= currentTime && !completed.has(p.pid)
    );

    if (available.length === 0) {
      // CPU idle — find next arrival
      const nextArrival = processes
        .filter(p => !completed.has(p.pid) && p.arrivalTime > currentTime)
        .reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);

      if (nextArrival === Infinity) break;

      // Close current segment if running
      if (runningPid !== null) {
        ganttChart.push({ pid: runningPid, startTime: currentSegmentStart, endTime: currentTime });
        runningPid = null;
      }

      events.push({
        time: currentTime,
        type: 'CPU_IDLE',
        pid: null,
        detail: `CPU idle from ${currentTime} to ${nextArrival}`,
      });
      ganttChart.push({ pid: null, startTime: currentTime, endTime: nextArrival });
      currentTime = nextArrival;
      currentSegmentStart = currentTime;
      continue;
    }

    // Pick process with shortest remaining time
    available.sort((a, b) => {
      const remA = remainingTime[a.pid];
      const remB = remainingTime[b.pid];
      if (remA !== remB) return remA - remB;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.pid.localeCompare(b.pid, undefined, { numeric: true });
    });

    const selectedPid = available[0].pid;

    // Check if we need to preempt or dispatch
    if (selectedPid !== runningPid) {
      // Preempt current process if one is running
      if (runningPid !== null) {
        events.push({
          time: currentTime,
          type: 'CPU_PREEMPT',
          pid: runningPid,
          detail: `Process ${runningPid} preempted (remaining=${remainingTime[runningPid]})`,
        });
        ganttChart.push({ pid: runningPid, startTime: currentSegmentStart, endTime: currentTime });
      }

      // Dispatch new process
      events.push({
        time: currentTime,
        type: 'CPU_DISPATCH',
        pid: selectedPid,
        detail: `Process ${selectedPid} dispatched to CPU (remaining=${remainingTime[selectedPid]})`,
      });
      runningPid = selectedPid;
      currentSegmentStart = currentTime;
    }

    // Execute for one time unit
    remainingTime[selectedPid]--;
    currentTime++;

    // Check if process completed
    if (remainingTime[selectedPid] === 0) {
      events.push({
        time: currentTime,
        type: 'PROCESS_COMPLETE',
        pid: selectedPid,
        detail: `Process ${selectedPid} completed at time ${currentTime}`,
      });
      ganttChart.push({ pid: selectedPid, startTime: currentSegmentStart, endTime: currentTime });
      completed.add(selectedPid);
      runningPid = null;
      currentSegmentStart = currentTime;
    } else {
      // Check if next tick will cause a context switch (look-ahead for arrivals)
      const nextArrivals = processes.filter(
        p => p.arrivalTime === currentTime && !completed.has(p.pid)
      );
      if (nextArrivals.length > 0) {
        // There are new arrivals, loop will handle preemption check
      }
    }

    // Safety: prevent infinite loops
    if (currentTime > maxTime) break;
  }

  // Close any remaining segment
  if (runningPid !== null) {
    ganttChart.push({ pid: runningPid, startTime: currentSegmentStart, endTime: currentTime });
  }

  // Sort events
  events.sort((a, b) => {
    if (a.time !== b.time) return a.time - b.time;
    const typeOrder: Record<string, number> = {
      'PROCESS_ARRIVE': 0,
      'CPU_PREEMPT': 1,
      'PROCESS_COMPLETE': 2,
      'CPU_IDLE': 3,
      'CPU_DISPATCH': 4,
    };
    return (typeOrder[a.type] || 0) - (typeOrder[b.type] || 0);
  });

  return { events, ganttChart, totalTime: currentTime };
}

export const srtf: Algorithm = {
  name: 'Shortest Remaining Time First (SRTF)',
  key: 'srtf',
  requiresPriority: false,
  requiresTimeQuantum: false,
  preemptive: true,
  description: 'Preemptive version of SJF. At each time unit, the process with the shortest remaining burst time runs. If a newly arrived process has less remaining time than the current one, the CPU is preempted. Optimal for minimizing average waiting time.',
  run: (processes: Process[], _config?: AlgorithmConfig) => runSRTF(processes),
};
