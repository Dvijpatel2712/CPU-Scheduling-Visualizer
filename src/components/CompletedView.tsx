import { motion, AnimatePresence } from 'framer-motion';
import { getProcessColor } from '../utils/colors';

interface CompletedViewProps {
  completed: string[];
}

export function CompletedView({ completed }: CompletedViewProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-blue-400" />
        Completed
        <span className="text-slate-600">({completed.length})</span>
      </h3>

      <div className="flex gap-2 flex-wrap min-h-[36px]">
        {completed.length === 0 ? (
          <span className="text-xs text-slate-600 italic">None yet</span>
        ) : (
          <AnimatePresence>
            {completed.map(pid => (
              <motion.div
                key={pid}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-slate-800 border border-slate-700"
                style={{ color: getProcessColor(pid) }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: getProcessColor(pid) }}
                />
                {pid}
                <span className="text-slate-600">✓</span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
