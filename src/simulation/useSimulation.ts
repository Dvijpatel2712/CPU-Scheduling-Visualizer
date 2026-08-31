// ============================================================
// useSimulation Hook
// ============================================================
// React hook that wraps SimulationEngine with play/pause/step/
// reset controls and a speed multiplier. Uses requestAnimationFrame
// and setInterval for smooth playback.
// ============================================================

import { useState, useCallback, useRef, useEffect } from 'react';
import { Process, SimulationSnapshot, SimulationStatus, AlgorithmConfig, ScheduleResult, ScheduleEvent } from '../algorithms/types';
import { algorithms } from '../algorithms';
import { SimulationEngine } from './engine';

interface UseSimulationReturn {
  // State
  status: SimulationStatus;
  currentSnapshot: SimulationSnapshot | null;
  currentStep: number;
  totalSteps: number;
  speed: number;
  allEvents: ScheduleEvent[];
  scheduleResult: ScheduleResult | null;

  // Actions
  initialize: (processes: Process[], algorithmKey: string, config?: AlgorithmConfig) => void;
  play: () => void;
  pause: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  jumpToStep: (step: number) => void;
  backToSetup: () => void;
}

const BASE_INTERVAL_MS = 600; // Base interval at 1x speed

export function useSimulation(): UseSimulationReturn {
  const [status, setStatus] = useState<SimulationStatus>('idle');
  const [currentStep, setCurrentStep] = useState(-1);
  const [totalSteps, setTotalSteps] = useState(0);
  const [currentSnapshot, setCurrentSnapshot] = useState<SimulationSnapshot | null>(null);
  const [speed, setSpeedState] = useState(1);
  const [allEvents, setAllEvents] = useState<ScheduleEvent[]>([]);
  const [scheduleResult, setScheduleResult] = useState<ScheduleResult | null>(null);

  const engineRef = useRef<SimulationEngine | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speedRef = useRef(1);

  // Keep speedRef in sync
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const clearPlayInterval = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const goToStep = useCallback((step: number) => {
    const engine = engineRef.current;
    if (!engine) return;

    const clampedStep = Math.max(0, Math.min(step, engine.getTotalSteps() - 1));
    const snapshot = engine.getSnapshot(clampedStep);
    if (snapshot) {
      setCurrentStep(clampedStep);
      setCurrentSnapshot(snapshot);

      if (clampedStep >= engine.getTotalSteps() - 1) {
        clearPlayInterval();
        setStatus('finished');
      }
    }
  }, [clearPlayInterval]);

  const initialize = useCallback((processes: Process[], algorithmKey: string, config?: AlgorithmConfig) => {
    clearPlayInterval();

    const algorithm = algorithms[algorithmKey];
    if (!algorithm) {
      console.error(`Algorithm "${algorithmKey}" not found`);
      return;
    }

    const result = algorithm.run(processes, config);
    const engine = new SimulationEngine(processes, result);
    engineRef.current = engine;
    setAllEvents(result.events);
    setScheduleResult(result);

    const total = engine.getTotalSteps();
    setTotalSteps(total);
    setStatus('paused');

    if (total > 0) {
      const snapshot = engine.getSnapshot(0);
      setCurrentStep(0);
      setCurrentSnapshot(snapshot);
    } else {
      setCurrentStep(-1);
      setCurrentSnapshot(null);
      setStatus('finished');
    }
  }, [clearPlayInterval]);

  const play = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;

    setStatus('running');

    clearPlayInterval();

    let step = currentStep;

    intervalRef.current = setInterval(() => {
      step++;
      if (step >= engine.getTotalSteps()) {
        clearPlayInterval();
        setStatus('finished');
        return;
      }

      const snapshot = engine.getSnapshot(step);
      if (snapshot) {
        setCurrentStep(step);
        setCurrentSnapshot(snapshot);
      }

      if (step >= engine.getTotalSteps() - 1) {
        clearPlayInterval();
        setStatus('finished');
      }
    }, BASE_INTERVAL_MS / speedRef.current);
  }, [currentStep, clearPlayInterval]);

  const pause = useCallback(() => {
    clearPlayInterval();
    setStatus('paused');
  }, [clearPlayInterval]);

  const stepForward = useCallback(() => {
    clearPlayInterval();
    const engine = engineRef.current;
    if (!engine) return;

    const nextStep = currentStep + 1;
    if (nextStep < engine.getTotalSteps()) {
      goToStep(nextStep);
      if (nextStep < engine.getTotalSteps() - 1) {
        setStatus('paused');
      }
    }
  }, [currentStep, goToStep, clearPlayInterval]);

  const stepBackward = useCallback(() => {
    clearPlayInterval();
    const engine = engineRef.current;
    if (!engine) return;

    const prevStep = currentStep - 1;
    if (prevStep >= 0) {
      goToStep(prevStep);
      setStatus('paused');
    }
  }, [currentStep, goToStep, clearPlayInterval]);

  const reset = useCallback(() => {
    clearPlayInterval();
    const engine = engineRef.current;
    if (!engine) return;

    if (engine.getTotalSteps() > 0) {
      const snapshot = engine.getSnapshot(0);
      setCurrentStep(0);
      setCurrentSnapshot(snapshot);
      setStatus('paused');
    }
  }, [clearPlayInterval]);

  const setSpeed = useCallback((newSpeed: number) => {
    setSpeedState(newSpeed);
    speedRef.current = newSpeed;

    // If currently playing, restart interval with new speed
    if (intervalRef.current !== null) {
      clearPlayInterval();

      const engine = engineRef.current;
      if (!engine) return;

      let step = currentStep;

      intervalRef.current = setInterval(() => {
        step++;
        if (step >= engine.getTotalSteps()) {
          clearPlayInterval();
          setStatus('finished');
          return;
        }

        const snapshot = engine.getSnapshot(step);
        if (snapshot) {
          setCurrentStep(step);
          setCurrentSnapshot(snapshot);
        }

        if (step >= engine.getTotalSteps() - 1) {
          clearPlayInterval();
          setStatus('finished');
        }
      }, BASE_INTERVAL_MS / newSpeed);
    }
  }, [currentStep, clearPlayInterval]);

  const jumpToStep = useCallback((step: number) => {
    clearPlayInterval();
    goToStep(step);
    setStatus('paused');
  }, [goToStep, clearPlayInterval]);

  const backToSetup = useCallback(() => {
    clearPlayInterval();
    engineRef.current = null;
    setStatus('idle');
    setCurrentStep(-1);
    setTotalSteps(0);
    setCurrentSnapshot(null);
    setAllEvents([]);
    setScheduleResult(null);
  }, [clearPlayInterval]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearPlayInterval();
    };
  }, [clearPlayInterval]);

  return {
    status,
    currentSnapshot,
    currentStep,
    totalSteps,
    speed,
    allEvents,
    scheduleResult,
    initialize,
    play,
    pause,
    stepForward,
    stepBackward,
    reset,
    setSpeed,
    jumpToStep,
    backToSetup,
  };
}
