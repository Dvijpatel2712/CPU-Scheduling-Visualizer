import { motion, AnimatePresence } from 'framer-motion';
import { getProcessColor, getProcessBgColor } from '../utils/colors';

interface ReadyQueueViewProps {
  queue: string[];
}

export function ReadyQueueView({ queue }: ReadyQueueViewProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-amber-400" />
        Ready Queue
        <span className="text-slate-600">({queue.length})</span>
      </h3>

      <div className="flex gap-2 items-center min-h-[44px] flex-wrap">
        {queue.length === 0 ? (
          <span className="text-xs text-slate-600 italic">Empty</span>
        ) : (
          <>
            <span className="text-slate-600 text-lg">⟨</span>
            <AnimatePresence mode="popLayout">
              {queue.map((pid, index) => (
                <motion.div
                  key={pid + '-' + index}
                  layout
                  initial={{ opacity: 0, scale: 0.8, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 10 }}
                  transition={{ duration: 0.25, type: 'spring', stiffness: 300, damping: 25 }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border text-sm font-mono font-medium"
                  style={{
                    borderColor: getProcessColor(pid) + '40',
                    backgroundColor: getProcessBgColor(pid) + '15',
                    color: getProcessColor(pid),
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: getProcessColor(pid) }}
                  />
                  {pid}
                </motion.div>
              ))}
            </AnimatePresence>
            <span className="text-slate-600 text-lg">⟩</span>
          </>
        )}

        {queue.length > 0 && (
          <span className="text-[10px] text-slate-600 ml-1">← front</span>
        )}
      </div>
    </div>
  );
}
