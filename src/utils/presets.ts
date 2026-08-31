// ============================================================
// Preset Process Sets
// ============================================================
// Quick-load examples for demos and testing.
// ============================================================

import { Process } from '../algorithms/types';

export interface Preset {
  name: string;
  description: string;
  processes: Process[];
  recommendedAlgorithm?: string;
  recommendedQuantum?: number;
}

export const presets: Preset[] = [
  {
    name: 'FCFS Classic',
    description: 'Galvin textbook example — demonstrates convoy effect',
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 24 },
      { pid: 'P2', arrivalTime: 0, burstTime: 3 },
      { pid: 'P3', arrivalTime: 0, burstTime: 3 },
    ],
    recommendedAlgorithm: 'fcfs',
  },
  {
    name: 'SJF with Staggered Arrivals',
    description: 'Shows how SJF picks shortest job from available processes',
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 6 },
      { pid: 'P2', arrivalTime: 2, burstTime: 8 },
      { pid: 'P3', arrivalTime: 4, burstTime: 7 },
      { pid: 'P4', arrivalTime: 5, burstTime: 3 },
    ],
    recommendedAlgorithm: 'sjf',
  },
  {
    name: 'SRTF Preemption Chain',
    description: 'Classic SRTF example showing multiple preemptions',
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 8 },
      { pid: 'P2', arrivalTime: 1, burstTime: 4 },
      { pid: 'P3', arrivalTime: 2, burstTime: 9 },
      { pid: 'P4', arrivalTime: 3, burstTime: 5 },
    ],
    recommendedAlgorithm: 'srtf',
  },
  {
    name: 'Priority Scheduling',
    description: 'Demonstrates priority-based execution order',
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 3 },
      { pid: 'P2', arrivalTime: 0, burstTime: 1, priority: 1 },
      { pid: 'P3', arrivalTime: 0, burstTime: 2, priority: 4 },
      { pid: 'P4', arrivalTime: 0, burstTime: 1, priority: 5 },
      { pid: 'P5', arrivalTime: 0, burstTime: 5, priority: 2 },
    ],
    recommendedAlgorithm: 'priority-np',
  },
  {
    name: 'Round Robin (Q=4)',
    description: 'Classic Round Robin with time quantum 4',
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 24 },
      { pid: 'P2', arrivalTime: 0, burstTime: 3 },
      { pid: 'P3', arrivalTime: 0, burstTime: 3 },
    ],
    recommendedAlgorithm: 'round-robin',
    recommendedQuantum: 4,
  },
  {
    name: 'Mixed Arrivals',
    description: '5 processes with different arrival times — good for comparing algorithms',
    processes: [
      { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 3 },
      { pid: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
      { pid: 'P3', arrivalTime: 2, burstTime: 8, priority: 4 },
      { pid: 'P4', arrivalTime: 3, burstTime: 2, priority: 2 },
      { pid: 'P5', arrivalTime: 4, burstTime: 4, priority: 5 },
    ],
  },
];

export function generateRandomProcesses(count: number = 5): Process[] {
  const processes: Process[] = [];
  for (let i = 1; i <= count; i++) {
    processes.push({
      pid: `P${i}`,
      arrivalTime: Math.floor(Math.random() * 10),
      burstTime: Math.floor(Math.random() * 10) + 1,
      priority: Math.floor(Math.random() * 5) + 1,
    });
  }
  return processes;
}
