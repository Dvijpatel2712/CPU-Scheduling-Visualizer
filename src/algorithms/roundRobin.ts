// ============================================================
// Round Robin Scheduling Algorithm
// ============================================================
// Each process gets a fixed time quantum on the CPU. If it
// doesn't finish within that quantum, it's preempted and placed
// at the BACK of the ready queue.
//
// Ready queue ordering:
// - New arrivals at time T enter the queue BEFORE the process
//   preempted at time T (standard textbook convention).
// - Within same arrival time, ordered by PID.
//
// Tie-breaking: FIFO order in the ready queue.
// ============================================================

import { Process, Algorithm, AlgorithmConfig, ScheduleResult, ScheduleEvent, GanttSegment } from './types';

function runRoundRobin(processes: Process[], timeQuantum: number): ScheduleResult {
  if (processes.length === 0) {
    return { events: [], ganttChart: [], totalTime: 0 };
  }

  const events: ScheduleEvent[] = [];
  const ganttChart: GanttSegment[] = [];

  // Track remaining burst time
  const remainingTime: Record<string, number> = {};
  for (const p of processes) {
    remainingTime[p.pid] = p.burstTime;
  }

  // Sort processes by arrival time, then PID for initial ordering
  const sorted = [...processes].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
    return a.pid.localeCompare(b.pid, undefined, { numeric: true });
  });

  const readyQueue: string[] = [];
  const completed = new Set<string>();
  const arrivedSet = new Set<string>();
  const inQueue = new Set<string>();
  let currentTime = 0;

  // Helper: add newly arrived processes to ready queue
  function addArrivals(upToTime: number) {
    for (const p of sorted) {
      if (!arrivedSet.has(p.pid) && p.arrivalTime <= upToTime) {
        events.push({
          time: p.arrivalTime,
          type: 'PROCESS_ARRIVE',
          pid: p.pid,
          detail: `Process ${p.pid} arrives (burst=${p.burstTime})`,
        });
        arrivedSet.add(p.pid);
        if (!completed.has(p.pid) && !inQueue.has(p.pid)) {
          readyQueue.push(p.pid);
          inQueue.add(p.pid);
        }
      }
    }
  }

  // Initial arrivals at time 0
  addArrivals(0);

  const maxTime = sorted.reduce(
    (max, p) => Math.max(max, p.arrivalTime),
    0
  ) + sorted.reduce((sum, p) => sum + p.burstTime, 0) + 1;

  while (completed.size < processes.length) {
    if (readyQueue.length === 0) {
      // CPU idle — jump to next arrival
      const nextArrival = sorted
        .filter(p => !completed.has(p.pid) && !arrivedSet.has(p.pid))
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
      addArrivals(currentTime);
      continue;
    }

    // Dequeue next process
    const pid = readyQueue.shift()!;
    inQueue.delete(pid);

    // Dispatch
    events.push({
      time: currentTime,
      type: 'CPU_DISPATCH',
      pid,
      detail: `Process ${pid} dispatched to CPU (remaining=${remainingTime[pid]}, quantum=${timeQuantum})`,
    });

    // Execute for min(quantum, remaining time)
    const executeTime = Math.min(timeQuantum, remainingTime[pid]);
    const startTime = currentTime;
    const endTime = currentTime + executeTime;

    remainingTime[pid] -= executeTime;
    currentTime = endTime;

    // Add arrivals that happened during this burst
    // (they enter the queue BEFORE the preempted process)
    addArrivals(currentTime);

    if (remainingTime[pid] === 0) {
      // Process completed
      events.push({
        time: currentTime,
        type: 'PROCESS_COMPLETE',
        pid,
        detail: `Process ${pid} completed at time ${currentTime}`,
      });
      completed.add(pid);
    } else {
      // Process preempted — goes to BACK of queue
      // NOTE: addArrivals() above already added new arrivals before this,
      // so the preempted process goes behind them. This is the standard convention.
      events.push({
        time: currentTime,
        type: 'CPU_PREEMPT',
        pid,
        detail: `Process ${pid} preempted (remaining=${remainingTime[pid]}), moved to back of queue`,
      });
      readyQueue.push(pid);
      inQueue.add(pid);
    }

    ganttChart.push({ pid, startTime, endTime });

    // Safety
    if (currentTime > maxTime) break;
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

export const roundRobin: Algorithm = {
  name: 'Round Robin (RR)',
  key: 'round-robin',
  requiresPriority: false,
  requiresTimeQuantum: true,
  preemptive: true,
  description: 'Each process gets a fixed time quantum. If it doesn\'t finish in that quantum, it\'s preempted and placed at the back of the ready queue. Fair and responsive, but average waiting time can be higher than SJF. Performance depends heavily on quantum size.',
  run: (processes: Process[], config?: AlgorithmConfig) => {
    const quantum = config?.timeQuantum ?? 2;
    return runRoundRobin(processes, quantum);
  },
};
