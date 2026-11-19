import type { TimePointData } from "@/components/dashboard/chart-types";

interface JobsOverTimeChartProps {
  data?: TimePointData[];
}

export function JobsOverTimeChart({
  data = [],
}: JobsOverTimeChartProps) {
  const maxVal = 100;
  const yTicks = [100, 75, 50, 25, 0];

  const width = 640;
  const height = 240;
  const paddingLeft = 36;
  const paddingRight = 24;
  const paddingTop = 20;
  const paddingBottom = 30;

  if (data.every((item) => item.count === 0)) {
    return (
      <div className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-xs">
        <h3 className="text-base font-semibold text-text-primary">
          Jobs Found Over Time
        </h3>
        <p className="mt-6 flex flex-1 items-center justify-center text-sm text-text-muted">
          No job search activity in the last 30 days.
        </p>
      </div>
    );
  }

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const points = data.map((item, idx) => {
    const x = paddingLeft + (idx / (data.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - (item.count / maxVal) * chartHeight;
    return { x, y, ...item };
  });

  // Calculate smooth cubic bezier path
  let pathD = "";
  if (points.length > 0) {
    pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;

      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
  }

  // Area path closing to bottom
  const areaD = `${pathD} L ${points[points.length - 1].x} ${
    paddingTop + chartHeight
  } L ${points[0].x} ${paddingTop + chartHeight} Z`;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <h3 className="text-base font-semibold text-text-primary">
        Jobs Found Over Time
      </h3>

      <div className="mt-6 w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Jobs Found Over Time area spline chart"
        >
          <defs>
            <linearGradient id="jobsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent, #7c5cfc)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--color-accent, #7c5cfc)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines & Y-axis labels */}
          {yTicks.map((tick) => {
            const y = paddingTop + chartHeight - (tick / maxVal) * chartHeight;
            return (
              <g key={tick} className="text-text-muted">
                <text
                  x={paddingLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-current text-[11px] font-normal"
                >
                  {tick}
                </text>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.25"
                  strokeDasharray="3 3"
                />
              </g>
            );
          })}

          {/* Area fill */}
          <path d={areaD} fill="url(#jobsGradient)" />

          {/* Smooth line */}
          <path
            d={pathD}
            fill="none"
            stroke="var(--color-accent, #7c5cfc)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* X-axis labels */}
          {points.map((pt) => (
            <text
              key={pt.day}
              x={pt.x}
              y={height - 8}
              textAnchor="middle"
              className="fill-text-muted text-[11px] font-normal"
            >
              {pt.day}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
