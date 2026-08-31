import { useState, useCallback, useEffect } from 'react';
import { Process } from './algorithms/types';
import { algorithms } from './algorithms';
import { useSimulation } from './simulation/useSimulation';
import { ProcessInputForm } from './components/ProcessInputForm';
import { ProcessTable } from './components/ProcessTable';
import { AlgorithmSelector } from './components/AlgorithmSelector';
import { GanttChart } from './components/GanttChart';
import { ReadyQueueView } from './components/ReadyQueueView';
import { CpuView } from './components/CpuView';
import { CompletedView } from './components/CompletedView';
import { PlaybackControls } from './components/PlaybackControls';
import { MetricsPanel } from './components/MetricsPanel';
import { EventLog } from './components/EventLog';
import { presets, generateRandomProcesses } from './utils/presets';
import { computeProcessMetrics, computeOverallMetrics } from './utils/metrics';
import { resetColors } from './utils/colors';

function App() {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('fcfs');
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [showPresets, setShowPresets] = useState(false);

  const sim = useSimulation();

  const algo = algorithms[selectedAlgorithm];
  const requiresPriority = algo?.requiresPriority ?? false;

  const nextPid = `P${processes.length + 1}`;

  const handleAddProcess = useCallback((process: Process) => {
    setProcesses(prev => [...prev, process]);
  }, []);

  const handleDeleteProcess = useCallback((pid: string) => {
    setProcesses(prev => prev.filter(p => p.pid !== pid));
  }, []);

  const handleLoadPreset = useCallback((preset: typeof presets[0]) => {
    resetColors();
    setProcesses(preset.processes);
    if (preset.recommendedAlgorithm) {
      setSelectedAlgorithm(preset.recommendedAlgorithm);
    }
    if (preset.recommendedQuantum) {
      setTimeQuantum(preset.recommendedQuantum);
    }
    setShowPresets(false);
  }, []);

  const handleRandomize = useCallback(() => {
    resetColors();
    const count = Math.floor(Math.random() * 4) + 3; // 3-6 processes
    setProcesses(generateRandomProcesses(count));
  }, []);

  const handleRunSimulation = useCallback(() => {
    if (processes.length === 0) return;
    resetColors();
    sim.initialize(processes, selectedAlgorithm, { timeQuantum });
  }, [processes, selectedAlgorithm, timeQuantum, sim]);

  // Compute live metrics from current snapshot
  const processMetrics = sim.currentSnapshot
    ? computeProcessMetrics(sim.currentSnapshot)
    : [];

  // Use the full schedule result from the hook for accurate overall metrics
  const overallMetrics = sim.scheduleResult
    ? computeOverallMetrics(processMetrics, sim.scheduleResult)
    : null;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          if (sim.status === 'running') sim.pause();
          else if (sim.status === 'paused') sim.play();
          break;
        case 'ArrowRight':
          e.preventDefault();
          sim.stepForward();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          sim.stepBackward();
          break;
        case 'r':
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            sim.reset();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sim]);

  const isSimulating = sim.status !== 'idle';

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold">
              ⚙
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                CPU Scheduler Visualizer
              </h1>
              <p className="text-[10px] text-slate-500">Interactive OS Scheduling Simulation</p>
            </div>
          </div>
          <div className="text-xs text-slate-600">
            Space: Play/Pause · ← → Step · R: Reset
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Configuration Section */}
        {!isSimulating && (
          <>
            {/* Algorithm Selection */}
            <Section title="Algorithm">
              <AlgorithmSelector
                selectedKey={selectedAlgorithm}
                onSelect={setSelectedAlgorithm}
                timeQuantum={timeQuantum}
                onTimeQuantumChange={setTimeQuantum}
              />
            </Section>

            {/* Process Input */}
            <Section title="Processes">
              <div className="space-y-4">
                <ProcessInputForm
                  onAdd={handleAddProcess}
                  existingPids={processes.map(p => p.pid)}
                  requiresPriority={requiresPriority}
                  nextPid={nextPid}
                />

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setShowPresets(!showPresets)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 transition-colors"
                  >
                    📋 Load Preset
                  </button>
                  <button
                    onClick={handleRandomize}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 transition-colors"
                  >
                    🎲 Random
                  </button>
                  {processes.length > 0 && (
                    <button
                      onClick={() => { resetColors(); setProcesses([]); }}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-red-900/30 border border-slate-700 rounded-lg text-xs text-slate-400 transition-colors"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {/* Presets dropdown */}
                {showPresets && (
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-2 space-y-1">
                    {presets.map((preset, i) => (
                      <button
                        key={i}
                        onClick={() => handleLoadPreset(preset)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                      >
                        <div className="text-sm font-medium text-white">{preset.name}</div>
                        <div className="text-xs text-slate-400">{preset.description}</div>
                      </button>
                    ))}
                  </div>
                )}

                <ProcessTable
                  processes={processes}
                  onDelete={handleDeleteProcess}
                  showPriority={requiresPriority}
                />

                {/* Run button */}
                {processes.length > 0 && (
                  <button
                    onClick={handleRunSimulation}
                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30"
                  >
                    ▶ Run Simulation — {algo?.name}
                  </button>
                )}
              </div>
            </Section>
          </>
        )}

        {/* Simulation Section */}
        {isSimulating && sim.currentSnapshot && (
          <>
            {/* Back to config */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => sim.backToSetup()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-300 transition-colors"
              >
                ← Back to Setup
              </button>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-slate-300">{algo?.name}</span>
                <span className="text-xs text-slate-500 font-mono">
                  t = {sim.currentSnapshot.currentTime}
                </span>
              </div>
            </div>

            {/* Playback Controls */}
            <Section title="Playback">
              <PlaybackControls
                status={sim.status}
                currentStep={sim.currentStep}
                totalSteps={sim.totalSteps}
                speed={sim.speed}
                onPlay={sim.play}
                onPause={sim.pause}
                onStepForward={sim.stepForward}
                onStepBackward={sim.stepBackward}
                onReset={sim.reset}
                onSetSpeed={sim.setSpeed}
                onJumpToStep={sim.jumpToStep}
              />
            </Section>

            {/* Gantt Chart */}
            <Section title="Gantt Chart">
              <GanttChart
                segments={sim.currentSnapshot.ganttSoFar}
                totalTime={sim.currentSnapshot.currentTime}
                currentTime={sim.currentSnapshot.currentTime}
              />
            </Section>

            {/* CPU + Ready Queue + Completed - Side by side */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Section title="" compact>
                <ReadyQueueView queue={sim.currentSnapshot.readyQueue} />
              </Section>

              <Section title="" compact>
                <CpuView
                  runningProcess={sim.currentSnapshot.runningProcess}
                  processStates={sim.currentSnapshot.processStates}
                  isPreempting={sim.currentSnapshot.currentEvent.type === 'CPU_PREEMPT'}
                />
              </Section>

              <Section title="" compact>
                <CompletedView completed={sim.currentSnapshot.completedProcesses} />
              </Section>
            </div>

            {/* Current Event Detail */}
            <Section title="Current Event">
              <div className="flex items-center gap-3 px-3 py-2 bg-slate-800/50 rounded-lg border border-slate-700/50">
                <span className="text-xs font-mono text-slate-500">
                  t={sim.currentSnapshot.currentEvent.time}
                </span>
                <span className={`text-sm font-medium ${
                  sim.currentSnapshot.currentEvent.type === 'PROCESS_COMPLETE'
                    ? 'text-emerald-400'
                    : sim.currentSnapshot.currentEvent.type === 'CPU_PREEMPT'
                    ? 'text-amber-400'
                    : sim.currentSnapshot.currentEvent.type === 'CPU_DISPATCH'
                    ? 'text-blue-400'
                    : sim.currentSnapshot.currentEvent.type === 'PROCESS_ARRIVE'
                    ? 'text-purple-400'
                    : 'text-slate-400'
                }`}>
                  {sim.currentSnapshot.currentEvent.detail}
                </span>
                <span className="text-[10px] text-slate-600 font-mono ml-auto">
                  {sim.currentSnapshot.currentEvent.type}
                </span>
              </div>
            </Section>

            {/* Event Log */}
            <Section title="Event Log">
              <EventLog
                events={sim.allEvents}
                currentStepIndex={sim.currentStep}
              />
            </Section>

            {/* Metrics */}
            <Section title="Metrics">
              <MetricsPanel
                processMetrics={processMetrics}
                overallMetrics={overallMetrics}
                totalProcesses={Object.keys(sim.currentSnapshot.processStates).length}
              />
            </Section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12 py-4 text-center text-xs text-slate-600">
        CPU Scheduling Algorithm Visualizer · Educational Tool for OS Students
      </footer>
    </div>
  );
}

function Section({
  title,
  children,
  compact = false,
}: {
  title: string;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`bg-slate-900/50 border border-slate-800 rounded-xl ${compact ? 'p-3' : 'p-4'}`}>
      {title && (
        <h2 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

export default App;
