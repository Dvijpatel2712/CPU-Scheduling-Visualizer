// ============================================================
// Priority Scheduling Algorithm
// ============================================================
// Lower priority number = higher priority (runs first).
// Implements both non-preemptive and preemptive variants.
//
// Non-preemptive: At each scheduling decision point, pick the
// highest-priority (lowest number) process from the ready queue.
// Once started, runs to completion.
//
// Preemptive: At each time unit, if a newly arrived process has
// higher priority than the running one, preempt.
//
// Tie-breaking: Earlier arrival time wins, then lower PID.
// ============================================================

import { Process, Algorithm, AlgorithmConfig, ScheduleResult, ScheduleEvent, GanttSegment } from './types';

// --------------- Non-Preemptive Priority ---------------

function runPriorityNonPreemptive(processes: Process[]): ScheduleResult {
  if (processes.length === 0) {
    return { events: [], ganttChart: [], totalTime: 0 };
  }

  const events: ScheduleEvent[] = [];
  const ganttChart: GanttSegment[] = [];
  let currentTime = 0;

  const completed = new Set<string>();
  const arrivedSet = new Set<string>();

  while (completed.size < processes.length) {
    // Emit arrivals
    for (const p of processes) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime <= currentTime) {
        events.push({
          time: p.arrivalTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime}, priority=${p.priority})`,
        });
        arrivedSet.add(p.pid);
      }
    }

    // Find available processes
    const available = processes.filter(
      p => p.arrivalTime <= currentTime && !completed.has(p.pid)
    );

    if (available.length === 0) {
      const nextArrival = processes
        .filter(p => !completed.has(p.pid))
        .reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);

      if (nextArrival === Infinity) break;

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

    // Sort by priority (lower = higher priority), then arrival, then PID
    available.sort((a, b) => {
      const prioA = a.priority ?? 0;
      const prioB = b.priority ?? 0;
      if (prioA !== prioB) return prioA - prioB;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.pid.localeCompare(b.pid, undefined, { numeric: true });
    });

    const selected = available[0];

    events.push({
      time: currentTime,
      type: 'CPU_DISPATCH',
      pid: selected.pid,
      detail: `Process ${selected.pid} dispatched (priority=${selected.priority})`,
    });

    const endTime = currentTime + selected.burstTime;

    // Emit arrivals during this burst
    for (const p of processes) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime > currentTime && p.arrivalTime <= endTime) {
        events.push({
          time: p.arrivalTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime}, priority=${p.priority})`,
        });
        arrivedSet.add(p.pid);
      }
    }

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

// --------------- Preemptive Priority ---------------

function runPriorityPreemptive(processes: Process[]): ScheduleResult {
  if (processes.length === 0) {
    return { events: [], ganttChart: [], totalTime: 0 };
  }

  const events: ScheduleEvent[] = [];
  const ganttChart: GanttSegment[] = [];

  const remainingTime: Record<string, number> = {};
  for (const p of processes) {
    remainingTime[p.pid] = p.burstTime;
  }

  const completed = new Set<string>();
  const arrivedSet = new Set<string>();
  let currentTime = 0;
  let runningPid: string | null = null;
  let currentSegmentStart = 0;

  const maxTime = processes.reduce(
    (max, p) => Math.max(max, p.arrivalTime),
    0
  ) + processes.reduce((sum, p) => sum + p.burstTime, 0);

  while (completed.size < processes.length) {
    // Emit arrivals
    for (const p of processes) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime === currentTime) {
        events.push({
          time: currentTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime}, priority=${p.priority})`,
        });
        arrivedSet.add(p.pid);
      }
    }

    // Find available
    const available = processes.filter(
      p => p.arrivalTime <= currentTime && !completed.has(p.pid)
    );

    if (available.length === 0) {
      const nextArrival = processes
        .filter(p => !completed.has(p.pid) && p.arrivalTime > currentTime)
        .reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);

      if (nextArrival === Infinity) break;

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

    // Sort by priority, then arrival, then PID
    available.sort((a, b) => {
      const prioA = a.priority ?? 0;
      const prioB = b.priority ?? 0;
      if (prioA !== prioB) return prioA - prioB;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.pid.localeCompare(b.pid, undefined, { numeric: true });
    });

    const selectedPid = available[0].pid;

    if (selectedPid !== runningPid) {
      if (runningPid !== null) {
        events.push({
          time: currentTime,
          type: 'CPU_PREEMPT',
          pid: runningPid,
          detail: `Process ${runningPid} preempted (remaining=${remainingTime[runningPid]})`,
        });
        ganttChart.push({ pid: runningPid, startTime: currentSegmentStart, endTime: currentTime });
      }

      events.push({
        time: currentTime,
        type: 'CPU_DISPATCH',
        pid: selectedPid,
        detail: `Process ${selectedPid} dispatched (priority=${processes.find(p => p.pid === selectedPid)?.priority}, remaining=${remainingTime[selectedPid]})`,
      });
      runningPid = selectedPid;
      currentSegmentStart = currentTime;
    }

    remainingTime[selectedPid]--;
    currentTime++;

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
    }

    if (currentTime > maxTime) break;
  }

  if (runningPid !== null) {
    ganttChart.push({ pid: runningPid, startTime: currentSegmentStart, endTime: currentTime });
  }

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

export const priorityNonPreemptive: Algorithm = {
  name: 'Priority (Non-Preemptive)',
  key: 'priority-np',
  requiresPriority: true,
  requiresTimeQuantum: false,
  preemptive: false,
  description: 'Each process has a priority value (lower number = higher priority). At each decision point, the highest-priority ready process is selected. Non-preemptive — once started, runs to completion. Can cause starvation of low-priority processes.',
  run: (processes: Process[], _config?: AlgorithmConfig) => runPriorityNonPreemptive(processes),
};

export const priorityPreemptive: Algorithm = {
  name: 'Priority (Preemptive)',
  key: 'priority-p',
  requiresPriority: true,
  requiresTimeQuantum: false,
  preemptive: true,
  description: 'Preemptive variant of priority scheduling. If a newly arrived process has higher priority (lower number) than the currently running one, the CPU is preempted. Can cause starvation of low-priority processes.',
  run: (processes: Process[], _config?: AlgorithmConfig) => runPriorityPreemptive(processes),
};
