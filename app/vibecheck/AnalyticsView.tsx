import { useState } from 'react';
import type {
  AnalyticsScope,
  CatalogProduct,
  SkinScanRecord,
  TryOnSession,
} from '../types/vibecheck';
import { computeAnalyticsSummary, formatCurrencyINR } from '../utils/metrics';
import { KpiCard } from './KpiCard';
import { WeeklyBarChart } from './WeeklyBarChart';
import { SemiGauge } from './SemiGauge';

interface AnalyticsViewProps {
  sessions: TryOnSession[];
  skinScans: SkinScanRecord[];
  products: CatalogProduct[];
}

export function AnalyticsView({ sessions, skinScans, products }: AnalyticsViewProps) {
  const [scope, setScope] = useState<AnalyticsScope>('all');
  const summary = computeAnalyticsSummary(sessions, skinScans, scope);

  const topProducts = [...products]
    .filter((p) => p.status === 'live')
    .sort((a, b) => b.tryOnCount - a.tryOnCount)
    .slice(0, 4);

  const recentEvents = [
    ...sessions.map((s) => ({
      id: s.id,
      type: 'Virtual Try-On',
      label: s.productName,
      detail: s.mode === 'camera' ? 'Live camera' : 'Photo upload',
      value: s.convertedToOrder ? formatCurrencyINR(s.orderValueInr) : 'Viewed',
      timestamp: s.timestamp,
    })),
    ...skinScans.map((sc) => ({
      id: sc.id,
      type: 'Skin Analyzer',
      label: `${sc.skinType} skin scan`,
      detail: sc.mode === 'camera' ? 'Studio camera' : 'Photo upload',
      value: `${sc.overallScore}/100`,
      timestamp: sc.timestamp,
    })),
  ]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header matching Reference 2 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#111a15]">
            Analytics
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-[#5c6862]">
            How shoppers use virtual try-on and skin analysis on your storefront, and who bought or left at checkout. Totals cover the last 30 days.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-full border border-[#e0e7e2] bg-white p-1 shrink-0"
          role="tablist"
          aria-label="Filter analytics by studio"
        >
          {(
            [
              { id: 'all', label: 'All studios' },
              { id: 'tryon', label: 'Virtual Try-On' },
              { id: 'skin', label: 'Skin Analyzer' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={scope === tab.id}
              onClick={() => setScope(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                scope === tab.id
                  ? 'bg-[#0d3b26] text-white'
                  : 'text-[#5c6862] hover:text-[#111a15]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Rows x 4 Columns KPI Grid faithfully matching Reference 2 */}
      <section aria-label="Primary metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Row 1 */}
        <KpiCard
          variant="hero"
          title={scope === 'skin' ? 'Skin scans' : 'Try-on sessions'}
          value={summary.sessions}
          note="Last 30 days"
        />
        <KpiCard
          title="Unique visitors"
          value={summary.uniqueVisitors}
          note="Last 30 days"
        />
        <KpiCard
          title="Camera sessions"
          value={summary.cameraSessions}
          note="Last 30 days"
        />
        <KpiCard
          title="Photo uploads"
          value={summary.photoUploads}
          note="Last 30 days"
        />

        {/* Row 2 */}
        <KpiCard
          variant="hero"
          title={scope === 'skin' ? 'Routine orders' : 'Orders after try-on'}
          value={summary.ordersAfterSession}
          note="Last 30 days"
        />
        <KpiCard
          title="Purchase rate"
          value={`${summary.purchaseRatePct}%`}
          note="Orders per try-on session"
        />
        <KpiCard
          title="Revenue"
          value={formatCurrencyINR(summary.revenueInr)}
          note="From try-on shoppers"
        />
        <KpiCard
          title="Bought what they tried"
          value={summary.boughtWhatTried}
          note="Orders with the tried product"
        />

        {/* Row 3 */}
        <KpiCard
          variant="hero"
          title="Abandoned checkouts"
          value={summary.abandonedCheckouts}
          note="Last 30 days"
        />
        <KpiCard
          title="Abandoned value"
          value={formatCurrencyINR(summary.abandonedValueInr)}
          note="Could still be recovered"
        />
        <KpiCard
          title="Checkout completion"
          value={`${summary.checkoutCompletionPct}%`}
          note="Purchased vs abandoned"
        />
        <KpiCard
          title="Reachable by email"
          value={summary.reachableByEmail}
          note="Abandoned, latest 100"
        />
      </section>

      {/* Chart Row matching Reference 2 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-6">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
            {scope === 'skin' ? 'Skin scans, last 7 days' : 'Try-ons, last 7 days'}
          </h2>
          <WeeklyBarChart data={summary.weeklyCounts} unitLabel="sessions" />
        </div>

        <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-3">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
            Engagement
          </h2>
          <div className="my-auto pt-3">
            <SemiGauge
              percentage={summary.engagementPct}
              subtitle={scope === 'skin' ? 'high skin score' : 'tried a shade'}
              primaryLegend={scope === 'skin' ? 'Optimal' : 'Tried a shade'}
              mutedLegend="Browsed only"
            />
          </div>
        </div>

        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-3">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
            Camera or photo
          </h2>
          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-center justify-between text-[13.5px]">
                <span className="font-semibold text-[#111a15]">Live camera</span>
                <span className="font-semibold text-[#111a15] tabular-nums">
                  {summary.liveCameraPct}%
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2ef]">
                <div
                  className="h-full rounded-full bg-[#146c43] transition-all duration-500"
                  style={{ width: `${summary.liveCameraPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[13.5px]">
                <span className="font-semibold text-[#111a15]">Photo upload</span>
                <span className="font-semibold text-[#111a15] tabular-nums">
                  {summary.photoUploadPct}%
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2ef]">
                <div
                  className="h-full rounded-full bg-[#0d3b26] transition-all duration-500"
                  style={{ width: `${summary.photoUploadPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Top Products & Recent Activity Row echoing Reference 2 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-6">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
            Top products
          </h2>
          <ul className="mt-4 divide-y divide-[#eef2ef]">
            {topProducts.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 shrink-0 rounded-xl border border-[#edf1ee] object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4f6f5]"
                    >
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ backgroundColor: product.shadeHex ?? '#0d3b26' }}
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-[#111a15]">
                      {product.name}
                    </p>
                    <p className="text-[12px] text-[#5c6862]">{product.category}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[13px] font-semibold text-[#0d3b26] tabular-nums">
                  {product.tryOnCount} {product.tryOnCount === 1 ? 'session' : 'sessions'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-6">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
            Recent activity
          </h2>
          <ul className="mt-4 divide-y divide-[#eef2ef]">
            {recentEvents.map((ev) => (
              <li
                key={ev.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold text-[#111a15]">
                    {ev.label}
                  </p>
                  <p className="text-[12px] text-[#5c6862]">
                    {ev.type} · {ev.detail}
                  </p>
                </div>
                <span className="shrink-0 text-[13px] font-semibold text-[#111a15] tabular-nums">
                  {ev.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
