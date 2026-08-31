// ============================================================
// Algorithm Registry
// ============================================================
// Central registry mapping algorithm keys to implementations.
// To add a new algorithm: implement the Algorithm interface
// and add it to this registry. No UI changes needed.
// ============================================================

import { Algorithm } from './types';
import { fcfs } from './fcfs';
import { sjf } from './sjf';
import { srtf } from './srtf';
import { priorityNonPreemptive, priorityPreemptive } from './priority';
import { roundRobin } from './roundRobin';

export const algorithms: Record<string, Algorithm> = {
  [fcfs.key]: fcfs,
  [sjf.key]: sjf,
  [srtf.key]: srtf,
  [priorityNonPreemptive.key]: priorityNonPreemptive,
  [priorityPreemptive.key]: priorityPreemptive,
  [roundRobin.key]: roundRobin,
};

export const algorithmList: Algorithm[] = Object.values(algorithms);

export { fcfs, sjf, srtf, priorityNonPreemptive, priorityPreemptive, roundRobin };
