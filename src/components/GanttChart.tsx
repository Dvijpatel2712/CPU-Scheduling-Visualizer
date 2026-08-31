import { GanttSegment } from '../algorithms/types';
import { getProcessColor, IDLE_COLOR } from '../utils/colors';

interface GanttChartProps {
  segments: GanttSegment[];
  totalTime: number;
  currentTime?: number;
}

export function GanttChart({ segments, totalTime, currentTime }: GanttChartProps) {
  if (segments.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 text-sm">
        Run the simulation to see the Gantt chart.
      </div>
    );
  }

  const displayTime = totalTime || segments[segments.length - 1]?.endTime || 10;
  const chartWidth = 800;
  const chartHeight = 56;
  const timeScale = chartWidth / displayTime;
  const labelY = chartHeight + 20;

  // Collect unique time boundaries for labels
  const timeLabels = new Set<number>();
  timeLabels.add(0);
  for (const seg of segments) {
    timeLabels.add(seg.startTime);
    timeLabels.add(seg.endTime);
  }

  return (
    <div className="overflow-x-auto pb-2">
      <svg
        width={chartWidth + 60}
        height={chartHeight + 36}
        className="min-w-full"
        viewBox={`-1 0 ${chartWidth + 62} ${chartHeight + 36}`}
      >
        {/* Segments */}
        {segments.map((seg, i) => {
          const x = seg.startTime * timeScale;
          const width = (seg.endTime - seg.startTime) * timeScale;
          const isIdle = seg.pid === null;
          const color = isIdle ? IDLE_COLOR : getProcessColor(seg.pid!);

          return (
            <g key={i}>
              <rect
                x={x}
                y={4}
                width={Math.max(width - 1, 1)}
                height={chartHeight - 8}
                rx={4}
                fill={color}
                opacity={isIdle ? 0.3 : 0.85}
                stroke={color}
                strokeWidth={1}
              />
              {/* Process label inside segment */}
              {width > 20 && (
                <text
                  x={x + width / 2}
                  y={chartHeight / 2 + 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize={width > 35 ? 13 : 10}
                  fontWeight="600"
                  fontFamily="monospace"
                >
                  {isIdle ? 'idle' : seg.pid}
                </text>
              )}
            </g>
          );
        })}

        {/* Current time indicator */}
        {currentTime !== undefined && currentTime > 0 && (
          <line
            x1={currentTime * timeScale}
            y1={0}
            x2={currentTime * timeScale}
            y2={chartHeight}
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="4 2"
          />
        )}

        {/* Time labels */}
        {Array.from(timeLabels)
          .sort((a, b) => a - b)
          .map(t => (
            <text
              key={t}
              x={t * timeScale}
              y={labelY}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize={11}
              fontFamily="monospace"
            >
              {t}
            </text>
          ))}

        {/* Bottom axis line */}
        <line
          x1={0}
          y1={chartHeight}
          x2={displayTime * timeScale}
          y2={chartHeight}
          stroke="#334155"
          strokeWidth={1}
        />
      </svg>
    </div>
  );
}
