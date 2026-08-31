// ============================================================
// Algorithm Validation Tests
// ============================================================
// Each algorithm is validated against hand-computed textbook
// examples. These are the correctness tests — if they fail,
// the Gantt chart and metrics will be wrong.
// ============================================================

import { describe, it, expect } from 'vitest';
import { fcfs, sjf, srtf, priorityNonPreemptive, priorityPreemptive, roundRobin } from './index';
import { Process, GanttSegment } from './types';

/** Helper: extract just pid/start/end from Gantt chart for easy comparison */
function ganttSimple(segments: GanttSegment[]) {
  return segments.map(s => ({
    pid: s.pid,
    start: s.startTime,
    end: s.endTime,
  }));
}

// ===================== FCFS =====================

describe('FCFS', () => {
  it('textbook example: all arrive at time 0', () => {
    // Galvin: P1(0,24), P2(0,3), P3(0,3)
    // Sorted by arrival then PID: P1, P2, P3
    // Gantt: P1[0-24] P2[24-27] P3[27-30]
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 24 },
      { pid: 'P2', arrivalTime: 0, burstTime: 3 },
      { pid: 'P3', arrivalTime: 0, burstTime: 3 },
    ];
    const result = fcfs.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 24 },
      { pid: 'P2', start: 24, end: 27 },
      { pid: 'P3', start: 27, end: 30 },
    ]);
    expect(result.totalTime).toBe(30);
  });

  it('staggered arrivals with idle gap', () => {
    // P1(0,3), P2(5,2)
    // Gantt: P1[0-3] IDLE[3-5] P2[5-7]
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 3 },
      { pid: 'P2', arrivalTime: 5, burstTime: 2 },
    ];
    const result = fcfs.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 3 },
      { pid: null, start: 3, end: 5 },
      { pid: 'P2', start: 5, end: 7 },
    ]);
    expect(result.totalTime).toBe(7);
  });

  it('single process', () => {
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 2, burstTime: 5 },
    ];
    const result = fcfs.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: null, start: 0, end: 2 },
      { pid: 'P1', start: 2, end: 7 },
    ]);
  });
});

// ===================== SJF =====================

describe('SJF (Non-Preemptive)', () => {
  it('textbook example: staggered arrivals', () => {
    // P1(0,6), P2(2,8), P3(4,7), P4(5,3)
    // At t=0: only P1 available → P1 runs [0-6]
    // At t=6: P2(8), P3(7), P4(3) available → P4 shortest [6-9]
    // At t=9: P2(8), P3(7) → P3 shortest [9-16]
    // At t=16: P2(8) → P2 [16-24]
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 6 },
      { pid: 'P2', arrivalTime: 2, burstTime: 8 },
      { pid: 'P3', arrivalTime: 4, burstTime: 7 },
      { pid: 'P4', arrivalTime: 5, burstTime: 3 },
    ];
    const result = sjf.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 6 },
      { pid: 'P4', start: 6, end: 9 },
      { pid: 'P3', start: 9, end: 16 },
      { pid: 'P2', start: 16, end: 24 },
    ]);
    expect(result.totalTime).toBe(24);
  });

  it('all arrive at time 0 — picks shortest first', () => {
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 6 },
      { pid: 'P2', arrivalTime: 0, burstTime: 2 },
      { pid: 'P3', arrivalTime: 0, burstTime: 8 },
    ];
    const result = sjf.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P2', start: 0, end: 2 },
      { pid: 'P1', start: 2, end: 8 },
      { pid: 'P3', start: 8, end: 16 },
    ]);
  });
});

// ===================== SRTF =====================

describe('SRTF (Preemptive SJF)', () => {
  it('textbook example', () => {
    // P1(0,8), P2(1,4), P3(2,9), P4(3,5)
    // t=0: P1 starts (rem=8)
    // t=1: P2 arrives (rem=4), P1 rem=7 → P2 preempts P1
    // t=2: P3 arrives (rem=9), P2 rem=3 → P2 continues
    // t=3: P4 arrives (rem=5), P2 rem=2 → P2 continues
    // t=5: P2 completes. Available: P1(rem=7), P3(rem=9), P4(rem=5) → P4
    // t=10: P4 completes. Available: P1(rem=7), P3(rem=9) → P1
    // t=17: P1 completes. Available: P3(rem=9) → P3
    // t=26: P3 completes.
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 8 },
      { pid: 'P2', arrivalTime: 1, burstTime: 4 },
      { pid: 'P3', arrivalTime: 2, burstTime: 9 },
      { pid: 'P4', arrivalTime: 3, burstTime: 5 },
    ];
    const result = srtf.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 1 },
      { pid: 'P2', start: 1, end: 5 },
      { pid: 'P4', start: 5, end: 10 },
      { pid: 'P1', start: 10, end: 17 },
      { pid: 'P3', start: 17, end: 26 },
    ]);
    expect(result.totalTime).toBe(26);
  });

  it('no preemption needed (all arrive at t=0, already shortest)', () => {
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 3 },
    ];
    const result = srtf.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 3 },
    ]);
  });
});

// ===================== Priority (Non-Preemptive) =====================

describe('Priority (Non-Preemptive)', () => {
  it('textbook example: all arrive at t=0', () => {
    // P1(0,10,3), P2(0,1,1), P3(0,2,4), P4(0,1,5), P5(0,5,2)
    // Priority order (lower=higher): P2(1), P5(2), P1(3), P3(4), P4(5)
    // Gantt: P2[0-1] P5[1-6] P1[6-16] P3[16-18] P4[18-19]
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 3 },
      { pid: 'P2', arrivalTime: 0, burstTime: 1, priority: 1 },
      { pid: 'P3', arrivalTime: 0, burstTime: 2, priority: 4 },
      { pid: 'P4', arrivalTime: 0, burstTime: 1, priority: 5 },
      { pid: 'P5', arrivalTime: 0, burstTime: 5, priority: 2 },
    ];
    const result = priorityNonPreemptive.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P2', start: 0, end: 1 },
      { pid: 'P5', start: 1, end: 6 },
      { pid: 'P1', start: 6, end: 16 },
      { pid: 'P3', start: 16, end: 18 },
      { pid: 'P4', start: 18, end: 19 },
    ]);
    expect(result.totalTime).toBe(19);
  });

  it('staggered arrivals with priority', () => {
    // P1(0,4,2), P2(1,3,1)
    // t=0: only P1 → runs to completion [0-4]
    // t=4: P2 available → [4-7]
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 2 },
      { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    ];
    const result = priorityNonPreemptive.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 4 },
      { pid: 'P2', start: 4, end: 7 },
    ]);
  });
});

// ===================== Priority (Preemptive) =====================

describe('Priority (Preemptive)', () => {
  it('preempts when higher priority arrives', () => {
    // P1(0,4,2), P2(2,3,1)
    // t=0-2: P1 runs (rem=2)
    // t=2: P2 arrives with higher priority (1<2) → preempts P1
    // t=2-5: P2 runs → completes
    // t=5-7: P1 resumes (rem=2) → completes
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 2 },
      { pid: 'P2', arrivalTime: 2, burstTime: 3, priority: 1 },
    ];
    const result = priorityPreemptive.run(processes);
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 2 },
      { pid: 'P2', start: 2, end: 5 },
      { pid: 'P1', start: 5, end: 7 },
    ]);
    expect(result.totalTime).toBe(7);
  });
});

// ===================== Round Robin =====================

describe('Round Robin', () => {
  it('textbook example: quantum=4', () => {
    // P1(0,24), P2(0,3), P3(0,3), quantum=4
    // t=0: P1 runs for 4 [0-4], preempted (rem=20)
    // t=4: P2 runs for 3 [4-7], completes
    // t=7: P3 runs for 3 [7-10], completes
    // t=10: P1 runs for 4 [10-14], preempted (rem=16)
    // ... P1 continues in chunks of 4 until done
    // P1 runs: [14-18](rem=12), [18-22](rem=8), [22-26](rem=4), [26-30](rem=0)
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 24 },
      { pid: 'P2', arrivalTime: 0, burstTime: 3 },
      { pid: 'P3', arrivalTime: 0, burstTime: 3 },
    ];
    const result = roundRobin.run(processes, { timeQuantum: 4 });
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 4 },
      { pid: 'P2', start: 4, end: 7 },
      { pid: 'P3', start: 7, end: 10 },
      { pid: 'P1', start: 10, end: 14 },
      { pid: 'P1', start: 14, end: 18 },
      { pid: 'P1', start: 18, end: 22 },
      { pid: 'P1', start: 22, end: 26 },
      { pid: 'P1', start: 26, end: 30 },
    ]);
    expect(result.totalTime).toBe(30);
  });

  it('quantum larger than all bursts — degrades to FCFS-like', () => {
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 3 },
      { pid: 'P2', arrivalTime: 0, burstTime: 2 },
      { pid: 'P3', arrivalTime: 0, burstTime: 1 },
    ];
    const result = roundRobin.run(processes, { timeQuantum: 10 });
    // All complete without preemption
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 3 },
      { pid: 'P2', start: 3, end: 5 },
      { pid: 'P3', start: 5, end: 6 },
    ]);
  });

  it('quantum=2 with staggered arrivals', () => {
    // P1(0,5), P2(1,4), P3(2,2), quantum=2
    // t=0: Q=[P1]. P1 runs [0-2], rem=3. Arrivals at t<=2: P2(1), P3(2). Q=[P2,P3,P1]
    // t=2: P2 runs [2-4], rem=2. Q=[P3,P1,P2]
    // t=4: P3 runs [4-6], rem=0. Completes. Q=[P1,P2]
    // t=6: P1 runs [6-8], rem=1. Q=[P2,P1]
    // t=8: P2 runs [8-10], rem=0. Completes. Q=[P1]
    // t=10: P1 runs [10-11], rem=0. Completes.
    const processes: Process[] = [
      { pid: 'P1', arrivalTime: 0, burstTime: 5 },
      { pid: 'P2', arrivalTime: 1, burstTime: 4 },
      { pid: 'P3', arrivalTime: 2, burstTime: 2 },
    ];
    const result = roundRobin.run(processes, { timeQuantum: 2 });
    expect(ganttSimple(result.ganttChart)).toEqual([
      { pid: 'P1', start: 0, end: 2 },
      { pid: 'P2', start: 2, end: 4 },
      { pid: 'P3', start: 4, end: 6 },
      { pid: 'P1', start: 6, end: 8 },
      { pid: 'P2', start: 8, end: 10 },
      { pid: 'P1', start: 10, end: 11 },
    ]);
    expect(result.totalTime).toBe(11);
  });
});
