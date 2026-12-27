interface WeeklyBarChartProps {
  data: { day: string; count: number }[];
  unitLabel?: string;
  singularLabel?: string;
}

export function WeeklyBarChart({
  data,
  unitLabel = 'sessions',
  singularLabel = 'session',
}: WeeklyBarChartProps) {
  const maxVal = Math.max(1, ...data.map((d) => d.count));

  return (
    <div
      className="flex h-[200px] items-end justify-between gap-2.5 sm:gap-4 px-1 pt-6 pb-2"
      role="img"
      aria-label={`Weekly activity chart showing ${data.map((d) => `${d.day}: ${d.count}`).join(', ')}`}
    >
      {data.map((item, index) => {
        const isEmpty = item.count === 0;
        const barHeightPx = isEmpty ? 42 : Math.max(92, Math.round((item.count / maxVal) * 148));
        const unit = item.count === 1 ? singularLabel : unitLabel;

        return (
          <div key={`${item.day}-${index}`} className="group flex flex-1 flex-col items-center gap-3">
            <div className="relative flex h-[156px] w-full items-end justify-center">
              <div
                title={`${item.count} ${unit}`}
                className={`w-9 sm:w-11 rounded-full transition-transform duration-200 group-hover:scale-[1.03] ${
                  isEmpty ? 'vc-hatch' : 'bg-[#0a3622]'
                }`}
                style={{ height: `${barHeightPx}px` }}
              />
              <span className="pointer-events-none absolute -top-6 rounded-md bg-[#0a291a] px-2 py-0.5 text-[11px] font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 tabular-nums whitespace-nowrap">
                {item.count}
              </span>
            </div>
            <span className="text-[12px] font-medium text-[#5c6862]">{item.day}</span>
          </div>
        );
      })}
    </div>
  );
}
