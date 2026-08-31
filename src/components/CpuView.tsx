import { motion, AnimatePresence } from 'framer-motion';
import { ProcessState } from '../algorithms/types';
import { getProcessColor } from '../utils/colors';

interface CpuViewProps {
  runningProcess: string | null;
  processStates: Record<string, ProcessState>;
  isPreempting?: boolean;
}

export function CpuView({ runningProcess, processStates, isPreempting }: CpuViewProps) {
  const state = runningProcess ? processStates[runningProcess] : null;
  const progress = state
    ? ((state.burstTime - state.remainingTime) / state.burstTime) * 100
    : 0;

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        CPU
      </h3>

      <div
        className={`relative rounded-xl border-2 p-4 min-h-[80px] flex items-center justify-center transition-all duration-300 ${
          runningProcess
            ? 'border-emerald-500/40 bg-emerald-500/5'
            : 'border-slate-700 bg-slate-800/50'
        } ${isPreempting ? 'border-red-500/60 bg-red-500/5' : ''}`}
      >
        <AnimatePresence mode="wait">
          {runningProcess && state ? (
            <motion.div
              key={runningProcess}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, x: 20 }}
              transition={{ duration: 0.2 }}
              className="text-center space-y-2 w-full"
            >
              <div className="flex items-center justify-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: getProcessColor(runningProcess) }}
                />
                <span
                  className="text-2xl font-mono font-bold"
                  style={{ color: getProcessColor(runningProcess) }}
                >
                  {runningProcess}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: getProcessColor(runningProcess) }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>Remaining: {state.remainingTime}</span>
                <span>Burst: {state.burstTime}</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-slate-600 text-sm font-medium"
            >
              Idle
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
