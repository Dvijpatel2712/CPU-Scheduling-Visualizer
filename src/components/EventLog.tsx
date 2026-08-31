import { useRef, useEffect } from 'react';
import { ScheduleEvent } from '../algorithms/types';

interface EventLogProps {
  events: ScheduleEvent[];
  currentStepIndex: number;
}

const EVENT_ICONS: Record<string, string> = {
  'PROCESS_ARRIVE': '📥',
  'CPU_DISPATCH': '▶️',
  'CPU_PREEMPT': '⏸️',
  'PROCESS_COMPLETE': '✅',
  'CPU_IDLE': '💤',
};

const EVENT_COLORS: Record<string, string> = {
  'PROCESS_ARRIVE': 'text-blue-400',
  'CPU_DISPATCH': 'text-emerald-400',
  'CPU_PREEMPT': 'text-amber-400',
  'PROCESS_COMPLETE': 'text-green-400',
  'CPU_IDLE': 'text-slate-500',
};

export function EventLog({ events, currentStepIndex }: EventLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentStepIndex]);

  if (events.length === 0) {
    return (
      <div className="text-center py-4 text-slate-500 text-sm">
        Events will appear here during simulation.
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="max-h-48 overflow-y-auto space-y-0.5 pr-1 scrollbar-thin">
      {events.slice(0, currentStepIndex + 1).map((event, i) => {
        const isActive = i === currentStepIndex;
        return (
          <div
            key={i}
            ref={isActive ? activeRef : undefined}
            className={`flex items-start gap-2 px-2 py-1 rounded text-xs transition-colors ${
              isActive
                ? 'bg-indigo-500/10 border border-indigo-500/20'
                : 'hover:bg-slate-800/50'
            }`}
          >
            <span className="font-mono text-slate-600 w-8 flex-shrink-0 text-right">
              t={event.time}
            </span>
            <span className="flex-shrink-0">{EVENT_ICONS[event.type] || '•'}</span>
            <span className={`${EVENT_COLORS[event.type] || 'text-slate-400'}`}>
              {event.detail}
            </span>
          </div>
        );
      })}
    </div>
  );
}
