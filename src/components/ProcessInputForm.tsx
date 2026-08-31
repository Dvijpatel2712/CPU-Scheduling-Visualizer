import { useState } from 'react';
import { Process } from '../algorithms/types';
import { validateProcess } from '../utils/validation';

interface ProcessInputFormProps {
  onAdd: (process: Process) => void;
  existingPids: string[];
  requiresPriority: boolean;
  nextPid: string;
}

export function ProcessInputForm({ onAdd, existingPids, requiresPriority, nextPid }: ProcessInputFormProps) {
  const [pid, setPid] = useState(nextPid);
  const [arrivalTime, setArrivalTime] = useState('0');
  const [burstTime, setBurstTime] = useState('');
  const [priority, setPriority] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update PID when nextPid changes
  if (pid !== nextPid && !existingPids.includes(pid)) {
    // Don't override if user manually changed it
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const process: Partial<Process> = {
      pid: pid.trim(),
      arrivalTime: parseInt(arrivalTime),
      burstTime: parseInt(burstTime),
      priority: requiresPriority ? parseInt(priority) : undefined,
    };

    const validationErrors = validateProcess(process, existingPids, requiresPriority);
    if (validationErrors.length > 0) {
      const errorMap: Record<string, string> = {};
      for (const err of validationErrors) {
        errorMap[err.field] = err.message;
      }
      setErrors(errorMap);
      return;
    }

    onAdd(process as Process);
    setErrors({});

    // Reset form with next PID
    const nextNum = parseInt(pid.replace(/\D/g, '') || '0') + 1;
    setPid(`P${nextNum}`);
    setArrivalTime('0');
    setBurstTime('');
    setPriority('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">PID</label>
        <input
          type="text"
          value={pid}
          onChange={e => setPid(e.target.value)}
          className={`w-20 px-3 py-2 bg-slate-800 border rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.pid ? 'border-red-500' : 'border-slate-600'}`}
          placeholder="P1"
        />
        {errors.pid && <span className="text-xs text-red-400">{errors.pid}</span>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Arrival</label>
        <input
          type="number"
          value={arrivalTime}
          onChange={e => setArrivalTime(e.target.value)}
          min="0"
          className={`w-20 px-3 py-2 bg-slate-800 border rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.arrivalTime ? 'border-red-500' : 'border-slate-600'}`}
          placeholder="0"
        />
        {errors.arrivalTime && <span className="text-xs text-red-400">{errors.arrivalTime}</span>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Burst</label>
        <input
          type="number"
          value={burstTime}
          onChange={e => setBurstTime(e.target.value)}
          min="1"
          className={`w-20 px-3 py-2 bg-slate-800 border rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.burstTime ? 'border-red-500' : 'border-slate-600'}`}
          placeholder="5"
        />
        {errors.burstTime && <span className="text-xs text-red-400">{errors.burstTime}</span>}
      </div>

      {requiresPriority && (
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Priority</label>
          <input
            type="number"
            value={priority}
            onChange={e => setPriority(e.target.value)}
            min="0"
            className={`w-20 px-3 py-2 bg-slate-800 border rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.priority ? 'border-red-500' : 'border-slate-600'}`}
            placeholder="1"
          />
          {errors.priority && <span className="text-xs text-red-400">{errors.priority}</span>}
        </div>
      )}

      <button
        type="submit"
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
      >
        Add Process
      </button>
    </form>
  );
}
