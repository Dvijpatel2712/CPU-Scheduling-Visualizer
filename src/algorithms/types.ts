// ============================================================
// Core Types for CPU Scheduling Algorithm Visualizer
// ============================================================
// These types are 100% pure TypeScript — no React imports.
// They define the contract between scheduling algorithms,
// the simulation engine, and the UI layer.
// ============================================================

/**
 * A process as input by the user.
 */
export interface Process {
  pid: string;          // Unique identifier, e.g. "P1", "P2"
  arrivalTime: number;  // >= 0, integer
  burstTime: number;    // > 0, integer
  priority?: number;    // Lower number = higher priority (used only by Priority Scheduling)
}

/**
 * Types of discrete simulation events.
 */
export type ScheduleEventType =
  | 'PROCESS_ARRIVE'    // A process enters the system at its arrival time
  | 'CPU_DISPATCH'      // A process is selected from the ready queue and starts/resumes on CPU
  | 'CPU_PREEMPT'       // The running process is preempted and returned to the ready queue
  | 'PROCESS_COMPLETE'  // A process finishes all its burst time
  | 'CPU_IDLE';         // No process available; CPU sits idle for one tick

/**
 * A single discrete event in the simulation timeline.
 */
export interface ScheduleEvent {
  time: number;                 // Discrete time unit when this event occurs
  type: ScheduleEventType;
  pid: string | null;           // Which process this event concerns (null for CPU_IDLE)
  detail: string;               // Human-readable explanation for the log
}

/**
 * One contiguous block in the Gantt chart.
 */
export interface GanttSegment {
  pid: string | null;   // null = idle
  startTime: number;
  endTime: number;
}

/**
 * Full output of a scheduling algorithm run.
 * This is the single source of truth for both the Gantt chart and animation.
 */
export interface ScheduleResult {
  events: ScheduleEvent[];        // Ordered list of all simulation events
  ganttChart: GanttSegment[];     // Contiguous Gantt blocks derived from events
  totalTime: number;              // Total simulation duration
}

/**
 * Configuration options passed to algorithms that need them.
 */
export interface AlgorithmConfig {
  timeQuantum?: number;   // Only used by Round Robin
}

/**
 * Interface every scheduling algorithm must implement.
 * Adding a new algorithm means implementing this interface — no UI changes needed.
 */
export interface Algorithm {
  name: string;                     // Display name, e.g. "Round Robin"
  key: string;                      // Unique key, e.g. "round-robin"
  requiresPriority: boolean;        // Does this algorithm use the priority field?
  requiresTimeQuantum: boolean;     // Does this algorithm need a time quantum?
  description: string;              // Brief educational description
  preemptive: boolean;              // Is this a preemptive algorithm?

  run(processes: Process[], config?: AlgorithmConfig): ScheduleResult;
}

// ============================================================
// Simulation State Types (used by the simulation engine & UI)
// ============================================================

/**
 * State of a single process at a given simulation snapshot.
 */
export interface ProcessState {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  remainingTime: number;
  priority?: number;
  state: 'NOT_ARRIVED' | 'READY' | 'RUNNING' | 'COMPLETED';
  firstDispatchTime?: number;   // For computing response time
  completionTime?: number;
}

/**
 * A snapshot of the entire simulation at a single point in time.
 * The UI renders exactly one of these at a time.
 */
export interface SimulationSnapshot {
  currentTime: number;
  currentStepIndex: number;
  totalSteps: number;
  runningProcess: string | null;
  readyQueue: string[];           // PIDs in ready-queue order
  completedProcesses: string[];
  processStates: Record<string, ProcessState>;
  ganttSoFar: GanttSegment[];     // Gantt chart segments up to currentTime
  currentEvent: ScheduleEvent;    // The event that produced this snapshot
}

/**
 * State machine for the simulation.
 */
export type SimulationStatus = 'idle' | 'running' | 'paused' | 'finished';

// ============================================================
// Metrics Types
// ============================================================

/**
 * Per-process computed metrics.
 */
export interface ProcessMetrics {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  completionTime: number;
  turnaroundTime: number;   // completionTime - arrivalTime
  waitingTime: number;      // turnaroundTime - burstTime
  responseTime: number;     // firstDispatchTime - arrivalTime
}

/**
 * Overall scheduling metrics for the entire run.
 */
export interface OverallMetrics {
  cpuUtilization: number;   // Percentage (0-100)
  throughput: number;       // Processes per time unit
  avgTurnaroundTime: number;
  avgWaitingTime: number;
  avgResponseTime: number;
}
