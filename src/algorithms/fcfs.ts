// ============================================================
// FCFS (First Come First Served) Scheduling Algorithm
// ============================================================
// Tie-breaking: Lower PID wins ties in arrival time.
// Non-preemptive: once a process starts, it runs to completion.
// ============================================================

import { Process, Algorithm, AlgorithmConfig, ScheduleResult, ScheduleEvent, GanttSegment } from './types';

function runFCFS(processes: Process[]): ScheduleResult {
  if (processes.length === 0) {
    return { events: [], ganttChart: [], totalTime: 0 };
  }

  // Sort by arrival time, then by PID for tie-breaking
  const sorted = [...processes].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
    return a.pid.localeCompare(b.pid, undefined, { numeric: true });
  });

  const events: ScheduleEvent[] = [];
  const ganttChart: GanttSegment[] = [];
  let currentTime = 0;

  // Track which processes have had their arrival event emitted
  const arrivedSet = new Set<string>();

  for (const process of sorted) {
    // Emit arrival events for all processes that arrive by the time we'd dispatch this one
    // First, handle any processes arriving before or at max(currentTime, process.arrivalTime)
    const dispatchTime = Math.max(currentTime, process.arrivalTime);

    // Emit arrivals for all processes arriving up to dispatchTime
    for (const p of sorted) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime <= dispatchTime) {
        events.push({
          time: p.arrivalTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime})`,
        });
        arrivedSet.add(p.pid);
      }
    }

    // If CPU would be idle, add idle segment
    if (currentTime < process.arrivalTime) {
      events.push({
        time: currentTime,
        type: 'CPU_IDLE',
        pid: null,
        detail: `CPU idle from ${currentTime} to ${process.arrivalTime}`,
      });
      ganttChart.push({
        pid: null,
        startTime: currentTime,
        endTime: process.arrivalTime,
      });
      currentTime = process.arrivalTime;
    }

    // Dispatch process
    events.push({
      time: currentTime,
      type: 'CPU_DISPATCH',
      pid: process.pid,
      detail: `Process ${process.pid} dispatched to CPU`,
    });

    const startTime = currentTime;
    const endTime = currentTime + process.burstTime;

    // Process completes
    events.push({
      time: endTime,
      type: 'PROCESS_COMPLETE',
      pid: process.pid,
      detail: `Process ${process.pid} completed at time ${endTime}`,
    });

    ganttChart.push({
      pid: process.pid,
      startTime,
      endTime,
    });

    currentTime = endTime;
  }

  // Emit any remaining arrival events
  for (const p of sorted) {
    if (!arrivedSet.has(p.pid)) {
      events.push({
        time: p.arrivalTime,
        type: 'PROCESS_ARRIVE',
        pid: p.pid,
        detail: `Process ${p.pid} arrives (burst=${p.burstTime})`,
      });
      arrivedSet.add(p.pid);
    }
  }

  // Sort events by time, then by a logical ordering of event types
  events.sort((a, b) => {
    if (a.time !== b.time) return a.time - b.time;
    const typeOrder: Record<string, number> = {
      'PROCESS_ARRIVE': 0,
      'PROCESS_COMPLETE': 1,
      'CPU_IDLE': 2,
      'CPU_DISPATCH': 3,
      'CPU_PREEMPT': 4,
    };
    return (typeOrder[a.type] || 0) - (typeOrder[b.type] || 0);
  });

  return { events, ganttChart, totalTime: currentTime };
}

export const fcfs: Algorithm = {
  name: 'First Come First Served (FCFS)',
  key: 'fcfs',
  requiresPriority: false,
  requiresTimeQuantum: false,
  preemptive: false,
  description: 'Processes are executed in the order they arrive. Non-preemptive — once a process starts, it runs to completion. Simple but can cause the "convoy effect" where short processes wait behind long ones.',
  run: (processes: Process[], _config?: AlgorithmConfig) => runFCFS(processes),
};
