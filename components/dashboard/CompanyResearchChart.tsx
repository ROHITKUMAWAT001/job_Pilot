import type { DailyActivityData } from "@/components/dashboard/chart-types";

interface CompanyResearchChartProps {
  data?: DailyActivityData[];
}

export function CompanyResearchChart({
  data = [],
}: CompanyResearchChartProps) {
  const maxVal = 12;
  const yTicks = [12, 9, 6, 3, 0];

  // SVG dimensions
  const width = 500;
  const height = 240;
  const paddingLeft = 32;
  const paddingRight = 16;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const barWidth = 24;
  const stepX = chartWidth / data.length;

  if (data.every((item) => item.count === 0)) {
    return (
      <div className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-xs">
        <h3 className="text-base font-semibold text-text-primary">
          Company Research Activity
        </h3>
        <p className="mt-6 flex flex-1 items-center justify-center text-sm text-text-muted">
          No company research activity in the last 7 days.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <h3 className="text-base font-semibold text-text-primary">
        Company Research Activity
      </h3>

      <div className="mt-6 w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Company Research Activity weekly bar chart"
        >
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

          {/* Bars & X-axis labels */}
          {data.map((item, idx) => {
            const barH = (item.count / maxVal) * chartHeight;
            const x = paddingLeft + idx * stepX + (stepX - barWidth) / 2;
            const y = paddingTop + chartHeight - barH;

            return (
              <g key={item.day} className="group">
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx="4"
                  ry="4"
                  fill="var(--color-info-medium, #2b7fff)"
                  className="transition-all duration-300 hover:opacity-85"
                >
                  <title>{`${item.day}: ${item.count} researched`}</title>
                </rect>
                <text
                  x={x + barWidth / 2}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-text-muted text-[11px] font-normal"
                >
                  {item.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
