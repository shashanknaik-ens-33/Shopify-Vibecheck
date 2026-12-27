import { ArrowUpRight, Check } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  note: string;
  variant?: 'hero' | 'surface';
  onAction?: () => void;
  actionLabel?: string;
}

export function KpiCard({
  title,
  value,
  note,
  variant = 'surface',
  onAction,
  actionLabel,
}: KpiCardProps) {
  const isHero = variant === 'hero';

  return (
    <div
      className={`relative flex min-h-[146px] flex-col justify-between rounded-[22px] p-5 transition-transform duration-200 ${
        isHero
          ? 'vc-hero-card text-white vc-panel-shadow'
          : 'bg-white text-[#111a15] border border-[#e5ebe7] vc-panel-shadow'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          className={`text-[15px] font-semibold tracking-[-0.01em] ${
            isHero ? 'text-white/95' : 'text-[#111a15]'
          }`}
        >
          {title}
        </h3>
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            aria-label={actionLabel ?? `Open ${title}`}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              isHero
                ? 'bg-white text-[#0d3b26] hover:bg-[#e9f2ed] focus-visible:ring-white'
                : 'border border-[#1f2923]/80 bg-white text-[#111a15] hover:bg-[#f2f6f4] focus-visible:ring-[#0d3b26]'
            }`}
          >
            <ArrowUpRight className="h-4 w-4 stroke-[2]" />
          </button>
        )}
      </div>

      <div className="mt-4">
        <div
          className={`text-[36px] font-bold leading-none tracking-[-0.03em] tabular-nums ${
            isHero ? 'text-white' : 'text-[#111a15]'
          }`}
        >
          {value}
        </div>
        <div className="mt-3 flex items-center gap-2 text-[12.5px] font-medium">
          <span
            className={`inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[5px] ${
              isHero ? 'bg-white/20 text-white' : 'bg-[#e8f3ec] text-[#146c43]'
            }`}
            aria-hidden="true"
          >
            <Check className="h-3 w-3 stroke-[2.75]" />
          </span>
          <span className={isHero ? 'text-white/85' : 'text-[#5c6862]'}>{note}</span>
        </div>
      </div>
    </div>
  );
}
