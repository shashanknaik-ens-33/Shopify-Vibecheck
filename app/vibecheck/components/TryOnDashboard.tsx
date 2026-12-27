import { useState } from 'react';
import { Camera, Plus, RefreshCw } from 'lucide-react';
import type {
  AppView,
  CatalogProduct,
  CategoryConfigItem,
  ProductFilter,
} from '../types/vibecheck';
import { computeCatalogStats, filterCatalogProducts } from '../utils/metrics';
import { KpiCard } from './KpiCard';
import { WeeklyBarChart } from './WeeklyBarChart';
import { SemiGauge } from './SemiGauge';
import { TopographicBg } from './TopographicBg';

interface TryOnDashboardProps {
  storeDomain: string;
  products: CatalogProduct[];
  categories: CategoryConfigItem[];
  weeklyData: { day: string; count: number }[];
  isSyncing: boolean;
  onSyncProducts: () => void;
  onOpenTryOn: (product?: CatalogProduct) => void;
  onNavigate: (view: AppView) => void;
}

const CATEGORY_BADGE_STYLES: Record<CategoryConfigItem['status'], string> = {
  live: 'bg-[#e8f3ec] text-[#146c43]',
  prototype: 'bg-[#e8f0fa] text-[#285999]',
  coming_soon: 'bg-[#fdf3e1] text-[#8f5b10]',
};

const CATEGORY_AVATAR_STYLES: Record<CategoryConfigItem['tone'], string> = {
  emerald: 'bg-[#e8f3ec] text-[#146c43]',
  blue: 'bg-[#e8f0fa] text-[#285999]',
  amber: 'bg-[#fdf3e1] text-[#8f5b10]',
};

const CATEGORY_STATUS_LABEL: Record<CategoryConfigItem['status'], string> = {
  live: 'Live',
  prototype: 'Prototype',
  coming_soon: 'Coming soon',
};

export function TryOnDashboard({
  storeDomain,
  products,
  categories,
  weeklyData,
  isSyncing,
  onSyncProducts,
  onOpenTryOn,
  onNavigate,
}: TryOnDashboardProps) {
  const [filter, setFilter] = useState<ProductFilter>('all');
  const stats = computeCatalogStats(products);
  const filteredProducts = filterCatalogProducts(products, filter);

  return (
    <div className="space-y-6">
      {/* Header Row matching Reference 1 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#111a15]">
            Dashboard
          </h1>
          <p className="mt-1 text-[14px] text-[#5c6862]">
            Welcome back, {storeDomain}. Manage virtual try-on for your catalog.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenTryOn()}
            className="inline-flex items-center gap-2 rounded-full bg-[#0d3b26] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#145537] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d3b26] focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
            Open try-on
          </button>
          <button
            type="button"
            onClick={onSyncProducts}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 rounded-full border border-[#1f2923]/75 bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#111a15] transition-colors hover:bg-[#eef2ef] disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d3b26] focus-visible:ring-offset-2"
          >
            <RefreshCw className={`h-4 w-4 stroke-[2] ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing…' : 'Sync products'}
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip matching Reference 1 */}
      <section aria-label="Catalog summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          variant="hero"
          title="Total products"
          value={stats.total}
          note={`${stats.matchedToCategory} matched to a try-on category`}
          onAction={() => setFilter('all')}
          actionLabel="Show all products"
        />
        <KpiCard
          title="Live try-on"
          value={stats.live}
          note="Lipstick"
          onAction={() => setFilter('live')}
          actionLabel="Filter live try-on products"
        />
        <KpiCard
          title="Prototype"
          value={stats.prototype}
          note="Glasses"
          onAction={() => onNavigate('config')}
          actionLabel="Configure prototype categories"
        />
        <KpiCard
          title="Coming soon"
          value={stats.comingSoon}
          note="Headbands and clothing"
          onAction={() => onNavigate('config')}
          actionLabel="View upcoming categories"
        />
      </section>

      {/* Middle Bento Row matching Reference 1 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Weekly Try-Ons Chart (5 cols) */}
        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
              Try-ons, last 7 days
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="rounded-full border border-[#d6ded9] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#111a15] transition-colors hover:bg-[#f2f6f4] whitespace-nowrap shrink-0"
            >
              View analytics
            </button>
          </div>
          <WeeklyBarChart data={weeklyData} singularLabel="try-on" unitLabel="try-ons" />
        </div>

        {/* Quick Test Card (3 cols) */}
        <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-3">
          <div>
            <p className="text-[14px] font-semibold text-[#111a15]">Quick test</p>
            <h2 className="mt-3 text-[20px] font-bold tracking-[-0.02em] text-[#0d3b26]">
              Try it on yourself
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#5c6862]">
              Open the live camera page to see exactly what your customers will see.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenTryOn()}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3b26] px-4 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#145537] whitespace-nowrap"
          >
            <Camera className="h-4 w-4 stroke-[2]" />
            Open try-on
          </button>
        </div>

        {/* Categories Card (4 cols so Headbands never truncates) */}
        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
              Categories
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('config')}
              className="rounded-full border border-[#d6ded9] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#111a15] transition-colors hover:bg-[#f2f6f4] whitespace-nowrap shrink-0"
            >
              Configure
            </button>
          </div>

          <ul className="mt-5 space-y-3.5">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.name).length;
              return (
                <li key={cat.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold ${
                        CATEGORY_AVATAR_STYLES[cat.tone]
                      }`}
                    >
                      {cat.letter}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[#111a15]">
                        {cat.name}
                      </p>
                      <p className="text-[12px] text-[#5c6862] tabular-nums">
                        {count} {count === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${
                      CATEGORY_BADGE_STYLES[cat.status]
                    }`}
                  >
                    {CATEGORY_STATUS_LABEL[cat.status]}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Bottom Row matching Reference 1 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Products Table / List (6 cols) */}
        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
              Products
            </h2>
          </div>

          <div
            className="mt-4 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter products"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                filter === 'all'
                  ? 'bg-[#0d3b26] text-white'
                  : 'border border-[#d6ded9] bg-white text-[#111a15] hover:bg-[#f2f6f4]'
              }`}
            >
              All {stats.total}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'live'}
              onClick={() => setFilter('live')}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                filter === 'live'
                  ? 'bg-[#0d3b26] text-white'
                  : 'border border-[#d6ded9] bg-white text-[#111a15] hover:bg-[#f2f6f4]'
              }`}
            >
              Live {stats.live}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'not_supported'}
              onClick={() => setFilter('not_supported')}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                filter === 'not_supported'
                  ? 'bg-[#0d3b26] text-white'
                  : 'border border-[#d6ded9] bg-white text-[#111a15] hover:bg-[#f2f6f4]'
              }`}
            >
              Not supported {stats.notSupported}
            </button>
          </div>

          <ul className="mt-5 divide-y divide-[#eef2ef]">
            {filteredProducts.map((product) => {
              const isLive = product.status === 'live';
              return (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 shrink-0 rounded-xl border border-[#edf1ee] bg-[#f8faf9] object-cover"
                      />
                    ) : product.shadeHex ? (
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#edf1ee] bg-[#f6f8f7]"
                      >
                        <span
                          className="h-6 w-6 rounded-full shadow-inner"
                          style={{ backgroundColor: product.shadeHex }}
                        />
                      </div>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="h-11 w-11 shrink-0 rounded-xl bg-[#ecf2ee]"
                      />
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#111a15]">
                        {product.name}
                      </p>
                      <p className="text-[12.5px] text-[#5c6862]">
                        {product.category}
                        {product.finish ? ` · ${product.finish}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${
                        isLive
                          ? 'bg-[#e8f3ec] text-[#146c43]'
                          : 'bg-[#f0f3f1] text-[#5c6862]'
                      }`}
                    >
                      {isLive ? 'Live' : 'Not supported'}
                    </span>
                    <button
                      type="button"
                      disabled={!isLive}
                      onClick={() => onOpenTryOn(product)}
                      className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                        isLive
                          ? 'border border-[#d6ded9] bg-white text-[#111a15] hover:border-[#0d3b26] hover:bg-[#f2f6f4]'
                          : 'border border-[#e9edeb] bg-[#fafbfb] text-[#98a39d] cursor-not-allowed'
                      }`}
                    >
                      Try on
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Catalog Coverage Gauge (3 cols) */}
        <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow lg:col-span-3">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
            Catalog coverage
          </h2>
          <div className="my-auto pt-4">
            <SemiGauge
              percentage={stats.coveragePct}
              subtitle="of products live"
              primaryLegend="Live"
              secondaryLegend="In development"
              mutedLegend="Not supported"
            />
          </div>
        </div>

        {/* Storefront Topographic Card (3 cols) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#0a3622] p-6 text-white vc-panel-shadow lg:col-span-3">
          <TopographicBg
            className="absolute inset-0 h-full w-full"
            strokeColor="rgba(128, 198, 158, 0.22)"
          />
          <div className="relative z-10">
            <h2 className="text-[16px] font-semibold text-white">Storefront</h2>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/80">
              Add the Vibecheck block to your product page in the theme editor so customers can try products on or run a skin scan.
            </p>
          </div>

          <div className="relative z-10 mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('skin')}
              className="w-full rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-[#0d3b26] transition-colors hover:bg-[#edf4f0]"
            >
              Open Skin Analyzer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('config')}
              className="w-full rounded-full border border-white/30 bg-white/10 px-4 py-2.5 text-[13px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Theme placement
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
