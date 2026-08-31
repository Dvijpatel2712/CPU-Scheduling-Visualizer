// ============================================================
// Simulation Engine
// ============================================================
// Converts a ScheduleResult into a steppable series of
// SimulationSnapshots. This is the single bridge between
// pure algorithm output and the React UI.
//
// The engine produces one snapshot per event, allowing the UI
// to step forward/backward through the simulation or play it
// at any speed.
// ============================================================

import {
  Process,
  ScheduleResult,
  ScheduleEvent,
  SimulationSnapshot,
  ProcessState,
  GanttSegment,
} from '../algorithms/types';

export class SimulationEngine {
  private snapshots: SimulationSnapshot[] = [];
  private processes: Process[];
  private result: ScheduleResult;

  constructor(processes: Process[], result: ScheduleResult) {
    this.processes = processes;
    this.result = result;
    this.buildSnapshots();
  }

  private buildSnapshots(): void {
    // Initialize process states
    const processStates: Record<string, ProcessState> = {};
    for (const p of this.processes) {
      processStates[p.pid] = {
        pid: p.pid,
        arrivalTime: p.arrivalTime,
        burstTime: p.burstTime,
        remainingTime: p.burstTime,
        priority: p.priority,
        state: 'NOT_ARRIVED',
      };
    }

    let runningProcess: string | null = null;
    const readyQueue: string[] = [];
    const completedProcesses: string[] = [];
    const ganttSoFar: GanttSegment[] = [];

    // Build a Gantt index: for each event, which Gantt segments have been completed
    const ganttByTime: GanttSegment[][] = [];
    let ganttIdx = 0;

    for (let i = 0; i < this.result.events.length; i++) {
      const event = this.result.events[i];

      // Deep clone process states
      const statesClone: Record<string, ProcessState> = {};
      for (const pid of Object.keys(processStates)) {
        statesClone[pid] = { ...processStates[pid] };
      }

      // Apply event to state
      switch (event.type) {
        case 'PROCESS_ARRIVE':
          if (event.pid) {
            processStates[event.pid].state = 'READY';
            if (!readyQueue.includes(event.pid) && event.pid !== runningProcess) {
              readyQueue.push(event.pid);
            }
          }
          break;

        case 'CPU_DISPATCH':
          if (event.pid) {
            // Remove from ready queue
            const idx = readyQueue.indexOf(event.pid);
            if (idx !== -1) readyQueue.splice(idx, 1);

            processStates[event.pid].state = 'RUNNING';
            if (processStates[event.pid].firstDispatchTime === undefined) {
              processStates[event.pid].firstDispatchTime = event.time;
            }
            runningProcess = event.pid;
          }
          break;

        case 'CPU_PREEMPT':
          if (event.pid) {
            processStates[event.pid].state = 'READY';
            readyQueue.push(event.pid);
            runningProcess = null;
          }
          break;

        case 'PROCESS_COMPLETE':
          if (event.pid) {
            processStates[event.pid].state = 'COMPLETED';
            processStates[event.pid].completionTime = event.time;
            processStates[event.pid].remainingTime = 0;
            completedProcesses.push(event.pid);
            runningProcess = null;
          }
          break;

        case 'CPU_IDLE':
          runningProcess = null;
          break;
      }

      // Update remaining times from Gantt chart
      // Walk Gantt segments to compute remaining times
      while (ganttIdx < this.result.ganttChart.length &&
             this.result.ganttChart[ganttIdx].endTime <= event.time) {
        const seg = this.result.ganttChart[ganttIdx];
        if (seg.pid && !ganttSoFar.some(
          g => g.pid === seg.pid && g.startTime === seg.startTime && g.endTime === seg.endTime
        )) {
          ganttSoFar.push({ ...seg });
        }
        ganttIdx++;
      }

      // Add current partial segment if process is running
      // Compute remaining time from Gantt chart
      this.updateRemainingTimes(processStates, event.time);

      // Clone for snapshot
      const snapshotStates: Record<string, ProcessState> = {};
      for (const pid of Object.keys(processStates)) {
        snapshotStates[pid] = { ...processStates[pid] };
      }

      // Build gantt so far for this snapshot
      const currentGantt: GanttSegment[] = [];
      for (const seg of this.result.ganttChart) {
        if (seg.endTime <= event.time) {
          currentGantt.push({ ...seg });
        } else if (seg.startTime < event.time) {
          // Partial segment
          currentGantt.push({ pid: seg.pid, startTime: seg.startTime, endTime: event.time });
        }
      }

      // For PROCESS_COMPLETE and CPU_PREEMPT, include the full segment
      if (event.type === 'PROCESS_COMPLETE' || event.type === 'CPU_PREEMPT') {
        const completedGantt: GanttSegment[] = [];
        for (const seg of this.result.ganttChart) {
          if (seg.endTime <= event.time) {
            completedGantt.push({ ...seg });
          }
        }
        // Use the full segments up to this time
        currentGantt.length = 0;
        currentGantt.push(...completedGantt);
      }

      this.snapshots.push({
        currentTime: event.time,
        currentStepIndex: i,
        totalSteps: this.result.events.length,
        runningProcess: runningProcess ? runningProcess : null,
        readyQueue: [...readyQueue],
        completedProcesses: [...completedProcesses],
        processStates: snapshotStates,
        ganttSoFar: currentGantt,
        currentEvent: event,
      });
    }
  }

  private updateRemainingTimes(states: Record<string, ProcessState>, currentTime: number): void {
    // Calculate remaining time from the Gantt chart
    for (const pid of Object.keys(states)) {
      if (states[pid].state === 'COMPLETED') {
        states[pid].remainingTime = 0;
        continue;
      }

      // Sum up time spent on CPU from Gantt chart up to currentTime
      let timeSpent = 0;
      for (const seg of this.result.ganttChart) {
        if (seg.pid === pid) {
          if (seg.endTime <= currentTime) {
            timeSpent += seg.endTime - seg.startTime;
          } else if (seg.startTime < currentTime) {
            timeSpent += currentTime - seg.startTime;
          }
        }
      }
      states[pid].remainingTime = states[pid].burstTime - timeSpent;
    }
  }

  getSnapshot(stepIndex: number): SimulationSnapshot | null {
    if (stepIndex < 0 || stepIndex >= this.snapshots.length) return null;
    return this.snapshots[stepIndex];
  }

  getTotalSteps(): number {
    return this.snapshots.length;
  }

  getAllSnapshots(): SimulationSnapshot[] {
    return this.snapshots;
  }

  getResult(): ScheduleResult {
    return this.result;
  }
}
