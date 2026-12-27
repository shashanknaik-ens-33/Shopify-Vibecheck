import { useRef, useState } from 'react';
import { Camera, Check, ScanFace, Upload } from 'lucide-react';
import type {
  AppView,
  SkinConcern,
  SkinScanRecord,
  StoreSettings,
  TryOnInputMode,
} from '../types/vibecheck';
import { ASSETS, SKINCARE_CATALOG } from '../data/seedData';
import { formatCurrencyINR, generateSkinScanResult } from '../utils/metrics';
import { KpiCard } from './KpiCard';
import { SemiGauge } from './SemiGauge';
import { WeeklyBarChart } from './WeeklyBarChart';

interface SkinAnalyzerViewProps {
  scans: SkinScanRecord[];
  settings: StoreSettings;
  routineIds: string[];
  onCompleteScan: (scan: SkinScanRecord) => void;
  onToggleRoutineProduct: (productId: string) => void;
  onNavigate: (view: AppView) => void;
}

const ALL_CONCERNS: SkinConcern[] = [
  'Hydration',
  'Redness',
  'Texture',
  'Uneven Tone',
  'Oil Balance',
];

const WEEK_DAYS = ['F', 'S', 'S', 'M', 'T', 'W', 'T'];

export function SkinAnalyzerView({
  scans,
  settings,
  routineIds,
  onCompleteScan,
  onToggleRoutineProduct,
  onNavigate,
}: SkinAnalyzerViewProps) {
  const [selectedConcerns, setSelectedConcerns] = useState<SkinConcern[]>(['Hydration', 'Texture']);
  const [mode, setMode] = useState<TryOnInputMode>(settings.defaultInputMode);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [activeZoneId, setActiveZoneId] = useState<string>('tzone');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const latestScan = scans[scans.length - 1];
  const avgScore =
    scans.length > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.overallScore, 0) / scans.length)
      : 0;
  const avgHydration =
    scans.length > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.hydration, 0) / scans.length)
      : 0;

  const weeklyCounts = WEEK_DAYS.map((day, dayIdx) => ({
    day,
    count: scans.filter((s) => s.dayIndex === dayIdx).length,
  }));

  const activeZone =
    latestScan?.zones.find((z) => z.id === activeZoneId) ?? latestScan?.zones[0];

  const toggleConcern = (concern: SkinConcern) => {
    setSelectedConcerns((prev) =>
      prev.includes(concern) ? prev.filter((c) => c !== concern) : [...prev, concern]
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMode('upload');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setUploadedPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRunScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    window.setTimeout(() => {
      const nextScan = generateSkinScanResult(
        selectedConcerns,
        mode,
        settings.skinScanSensitivity,
        scans.length
      );
      onCompleteScan(nextScan);
      setActiveZoneId(nextScan.zones[0]?.id ?? 'forehead');
      setIsScanning(false);
    }, 900);
  };

  const metricBars = latestScan
    ? [
        { label: 'Hydration', value: latestScan.hydration },
        { label: 'Texture smoothness', value: latestScan.texture },
        { label: 'Redness calm', value: latestScan.rednessBalance },
        { label: 'Tone evenness', value: latestScan.toneEvenness },
        { label: 'Oil balance', value: latestScan.oilBalance },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header matching Reference 1 & 2 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#111a15]">
            Skin Analyzer
          </h1>
          <p className="mt-1 text-[14px] text-[#5c6862]">
            Assess skin zones across hydration, texture, redness, and tone to match catalog skincare routines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleRunScan}
            disabled={isScanning}
            className="inline-flex items-center gap-2 rounded-full bg-[#0d3b26] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#145537] disabled:opacity-70 whitespace-nowrap shrink-0"
          >
            <ScanFace className="h-4 w-4 stroke-[2]" />
            {isScanning ? 'Analyzing skin…' : 'Run skin analysis'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="rounded-full border border-[#1f2923]/75 bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#111a15] transition-colors hover:bg-[#eef2ef] whitespace-nowrap shrink-0"
          >
            View analytics
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip in matching Vibecheck Theme */}
      <section aria-label="Skin analyzer summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          variant="hero"
          title="Scans completed"
          value={scans.length}
          note="Saved to storefront insights"
        />
        <KpiCard
          title="Avg skin score"
          value={`${avgScore}`}
          note={latestScan ? `${latestScan.skinType} profile detected` : 'Ready to scan'}
        />
        <KpiCard
          title="Hydration index"
          value={`${avgHydration}%`}
          note="Across completed scans"
        />
        <KpiCard
          title="Routine items"
          value={routineIds.length}
          note="Matched skincare products"
        />
      </section>

      {/* Main Analyzer Workbench */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Face Zone Scanner Preview (5 cols) */}
        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-5 vc-panel-shadow lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#111a15]">Zone scanner</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMode('camera')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  mode === 'camera'
                    ? 'bg-[#0d3b26] text-white'
                    : 'border border-[#d6ded9] bg-white text-[#111a15]'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                Studio
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  mode === 'upload'
                    ? 'bg-[#0d3b26] text-white'
                    : 'border border-[#d6ded9] bg-white text-[#111a15]'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                Upload
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
                aria-label="Upload portrait for skin analysis"
              />
            </div>
          </div>

          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[20px] border border-[#e5ebe7] bg-[#f4f6f5]">
            <img
              src={mode === 'upload' && uploadedPhoto ? uploadedPhoto : ASSETS.modelPortrait}
              alt="Portrait ready for skin zone analysis"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />

            {/* Animated scan sweep bar during active analysis */}
            {isScanning && (
              <div className="pointer-events-none absolute inset-0 bg-[#0d3b26]/12">
                <div className="vc-scan-line h-1 w-full bg-[#19784c] shadow-[0_0_24px_rgba(25,120,76,0.9)]" />
              </div>
            )}

            {/* Interactive Zone Markers */}
            {!isScanning &&
              latestScan?.zones.map((zone) => {
                const isActive = zone.id === activeZone?.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    aria-label={`${zone.zone}: ${zone.score} out of 100`}
                    onClick={() => setActiveZoneId(zone.id)}
                    style={{ left: `${zone.xPct}%`, top: `${zone.yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 text-[11px] font-bold tabular-nums transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isActive
                        ? 'scale-110 border-white bg-[#0d3b26] text-white shadow-lg'
                        : 'border-white/90 bg-white/88 text-[#0d3b26] shadow hover:scale-105'
                    }`}
                  >
                    {zone.score}
                  </button>
                );
              })}

            {/* Active Zone Insight Card */}
            {activeZone && !isScanning && (
              <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-[#0a291a]/88 px-4 py-3 text-white backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-semibold">{activeZone.zone}</span>
                  <span className="text-[12px] font-semibold text-[#b8e2ca] tabular-nums">
                    {activeZone.statusLabel} · {activeZone.score}/100
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-snug text-white/80">{activeZone.summary}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Diagnostics & Controls Column (7 cols) */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Concern Selection */}
          <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow">
            <h2 className="text-[16px] font-semibold text-[#111a15]">Focus concerns</h2>
            <p className="mt-1 text-[13px] text-[#5c6862]">
              Select areas to prioritize before running a new skin analysis scan.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {ALL_CONCERNS.map((concern) => {
                const selected = selectedConcerns.includes(concern);
                return (
                  <button
                    key={concern}
                    type="button"
                    onClick={() => toggleConcern(concern)}
                    aria-pressed={selected}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-[#0d3b26] text-white'
                        : 'border border-[#d6ded9] bg-white text-[#111a15] hover:bg-[#f2f6f4]'
                    }`}
                  >
                    {concern}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Score Gauge + Breakdown Bars */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow md:col-span-5">
              <h2 className="text-[16px] font-semibold text-[#111a15]">Overall skin score</h2>
              <div className="my-auto pt-3">
                <SemiGauge
                  percentage={latestScan?.overallScore ?? 0}
                  subtitle={`${latestScan?.skinType ?? 'Balanced'} skin`}
                  primaryLegend="Optimal"
                  mutedLegend="Target"
                />
              </div>
            </div>

            <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow md:col-span-7">
              <h2 className="text-[16px] font-semibold text-[#111a15]">Metric breakdown</h2>
              <ul className="mt-5 space-y-4">
                {metricBars.map((metric) => (
                  <li key={metric.label}>
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-[#111a15]">{metric.label}</span>
                      <span className="font-semibold text-[#0d3b26] tabular-nums">
                        {metric.value}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2ef]">
                      <div
                        className="h-full rounded-full bg-[#146c43] transition-all duration-500"
                        style={{ width: `${metric.value}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommended Routine Products */}
          <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#111a15]">Matched skincare routine</h2>
              <span className="text-[12.5px] font-medium text-[#5c6862] tabular-nums">
                {SKINCARE_CATALOG.length} steps
              </span>
            </div>

            <ul className="mt-4 divide-y divide-[#eef2ef]">
              {SKINCARE_CATALOG.map((product) => {
                const isRecommended = latestScan?.recommendedProductIds.includes(product.id);
                const inRoutine = routineIds.includes(product.id);
                return (
                  <li
                    key={product.id}
                    className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[12px] font-bold"
                        style={{
                          backgroundColor: product.swatchColor,
                          color: product.accentColor,
                        }}
                      >
                        {product.step.slice(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[#111a15]">
                          {product.name}
                        </p>
                        <p className="text-[12.5px] text-[#5c6862]">
                          {product.step} · {product.keyBenefit}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {isRecommended && (
                        <span className="text-[12px] font-semibold text-[#146c43] whitespace-nowrap">
                          Recommended
                        </span>
                      )}
                      <span className="text-[13px] font-semibold text-[#111a15] tabular-nums">
                        {formatCurrencyINR(product.priceInr)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleRoutineProduct(product.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                          inRoutine
                            ? 'bg-[#e8f3ec] text-[#146c43]'
                            : 'border border-[#d6ded9] bg-white text-[#111a15] hover:border-[#0d3b26] hover:bg-[#f2f6f4]'
                        }`}
                      >
                        {inRoutine && <Check className="h-3.5 w-3.5" />}
                        {inRoutine ? 'In routine' : 'Add'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Bottom 7-Day Scan Activity Row */}
      <section className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow">
        <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[#111a15]">
          Skin scans, last 7 days
        </h2>
        <WeeklyBarChart data={weeklyCounts} unitLabel="scans" />
      </section>
    </div>
  );
}
