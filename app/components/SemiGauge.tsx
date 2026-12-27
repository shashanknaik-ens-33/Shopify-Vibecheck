import { useId } from 'react';

interface SemiGaugeProps {
  percentage: number;
  subtitle: string;
  primaryLegend?: string;
  secondaryLegend?: string;
  mutedLegend?: string;
}

export function SemiGauge({
  percentage,
  subtitle,
  primaryLegend,
  secondaryLegend,
  mutedLegend,
}: SemiGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const patternId = useId();
  const radius = 84;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[232px]">
        <svg viewBox="0 0 210 122" className="w-full overflow-visible" role="img" aria-label={`${clamped}% ${subtitle}`}>
          <defs>
            <pattern
              id={patternId}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="8" height="8" fill="#f1f4f2" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="#cfd7d2" strokeWidth="3" />
            </pattern>
          </defs>

          {/* Unfilled hatched semi-arc */}
          <path
            d="M 21 105 A 84 84 0 0 1 189 105"
            fill="none"
            stroke={`url(#${patternId})`}
            strokeWidth="22"
            strokeLinecap="round"
          />

          {/* Filled forest green semi-arc */}
          {clamped > 0 && (
            <path
              d="M 21 105 A 84 84 0 0 1 189 105"
              fill="none"
              stroke="#0a3622"
              strokeWidth="22"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-500 ease-out"
            />
          )}
        </svg>

        <div className="absolute inset-x-0 bottom-2 flex flex-col items-center text-center">
          <span className="text-[32px] font-bold leading-none tracking-tight text-[#111a15] tabular-nums">
            {clamped}%
          </span>
          <span className="mt-1.5 text-[12px] font-medium text-[#5c6862]">{subtitle}</span>
        </div>
      </div>

      {(primaryLegend || secondaryLegend || mutedLegend) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12px] text-[#5c6862]">
          {primaryLegend && (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0a3622]" aria-hidden="true" />
              {primaryLegend}
            </span>
          )}
          {secondaryLegend && (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-full bg-[#19784c]" aria-hidden="true" />
              {secondaryLegend}
            </span>
          )}
          {mutedLegend && (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="vc-hatch h-2.5 w-2.5 rounded-full border border-[#d6dcd8]" aria-hidden="true" />
              {mutedLegend}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
