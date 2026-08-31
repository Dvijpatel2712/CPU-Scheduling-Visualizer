import { SimulationStatus } from '../algorithms/types';

interface PlaybackControlsProps {
  status: SimulationStatus;
  currentStep: number;
  totalSteps: number;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onSetSpeed: (speed: number) => void;
  onJumpToStep: (step: number) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2, 3, 4];

export function PlaybackControls({
  status,
  currentStep,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onStepForward,
  onStepBackward,
  onReset,
  onSetSpeed,
  onJumpToStep,
}: PlaybackControlsProps) {
  const isIdle = status === 'idle';
  const isRunning = status === 'running';
  const isFinished = status === 'finished';
  const canStepForward = !isIdle && currentStep < totalSteps - 1;
  const canStepBackward = !isIdle && currentStep > 0;

  return (
    <div className="space-y-3">
      {/* Main controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Step Backward */}
        <button
          onClick={onStepBackward}
          disabled={!canStepBackward}
          className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
          title="Step Backward"
        >
          ⏮
        </button>

        {/* Play / Pause */}
        {isRunning ? (
          <button
            onClick={onPause}
            className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium transition-colors text-sm"
            title="Pause"
          >
            ⏸ Pause
          </button>
        ) : (
          <button
            onClick={onPlay}
            disabled={isIdle || isFinished}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
            title="Play"
          >
            ▶ Play
          </button>
        )}

        {/* Step Forward */}
        <button
          onClick={onStepForward}
          disabled={!canStepForward}
          className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
          title="Step Forward"
        >
          ⏭
        </button>

        {/* Reset */}
        <button
          onClick={onReset}
          disabled={isIdle}
          className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
          title="Reset"
        >
          ↺ Reset
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-slate-700 mx-1" />

        {/* Speed */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500">Speed:</span>
          {SPEED_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => onSetSpeed(s)}
              className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                speed === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Progress bar / Scrub */}
      {!isIdle && totalSteps > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500 w-16">
            {currentStep + 1}/{totalSteps}
          </span>
          <input
            type="range"
            min={0}
            max={totalSteps - 1}
            value={currentStep}
            onChange={e => onJumpToStep(parseInt(e.target.value))}
            className="flex-1 h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-500 [&::-webkit-slider-thumb]:cursor-pointer
              [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-indigo-500/30"
          />
          {isFinished && (
            <span className="text-xs text-emerald-400 font-medium">✓ Complete</span>
          )}
        </div>
      )}
    </div>
  );
}
