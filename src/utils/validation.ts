// ============================================================
// Input Validation
// ============================================================

import { Process } from '../algorithms/types';

export interface ValidationError {
  field: string;
  message: string;
}

export function validateProcess(
  process: Partial<Process>,
  existingPids: string[],
  requiresPriority: boolean,
  editingPid?: string
): ValidationError[] {
  const errors: ValidationError[] = [];

  // PID validation
  if (!process.pid || process.pid.trim() === '') {
    errors.push({ field: 'pid', message: 'Process ID is required' });
  } else if (
    existingPids.includes(process.pid) &&
    process.pid !== editingPid
  ) {
    errors.push({ field: 'pid', message: 'Process ID must be unique' });
  }

  // Arrival time
  if (process.arrivalTime === undefined || process.arrivalTime === null) {
    errors.push({ field: 'arrivalTime', message: 'Arrival time is required' });
  } else if (process.arrivalTime < 0) {
    errors.push({ field: 'arrivalTime', message: 'Arrival time cannot be negative' });
  } else if (!Number.isInteger(process.arrivalTime)) {
    errors.push({ field: 'arrivalTime', message: 'Arrival time must be an integer' });
  }

  // Burst time
  if (process.burstTime === undefined || process.burstTime === null) {
    errors.push({ field: 'burstTime', message: 'Burst time is required' });
  } else if (process.burstTime <= 0) {
    errors.push({ field: 'burstTime', message: 'Burst time must be greater than 0' });
  } else if (!Number.isInteger(process.burstTime)) {
    errors.push({ field: 'burstTime', message: 'Burst time must be an integer' });
  }

  // Priority (only when required)
  if (requiresPriority) {
    if (process.priority === undefined || process.priority === null) {
      errors.push({ field: 'priority', message: 'Priority is required for this algorithm' });
    } else if (process.priority < 0) {
      errors.push({ field: 'priority', message: 'Priority cannot be negative' });
    } else if (!Number.isInteger(process.priority)) {
      errors.push({ field: 'priority', message: 'Priority must be an integer' });
    }
  }

  return errors;
}

export function validateTimeQuantum(quantum: number): string | null {
  if (quantum <= 0) return 'Time quantum must be greater than 0';
  if (!Number.isInteger(quantum)) return 'Time quantum must be an integer';
  return null;
}
