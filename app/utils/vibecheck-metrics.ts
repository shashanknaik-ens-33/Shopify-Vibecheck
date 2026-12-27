import type {
  AnalyticsScope,
  CatalogProduct,
  ProductFilter,
  SkinConcern,
  SkinScanRecord,
  SkinZoneMetric,
  TryOnSession,
} from '../types/vibecheck';

export interface CatalogStats {
  total: number;
  live: number;
  prototype: number;
  comingSoon: number;
  notSupported: number;
  matchedToCategory: number;
  coveragePct: number;
}

export function computeCatalogStats(products: CatalogProduct[]): CatalogStats {
  const tryOnCatalog = products.filter((p) => p.category !== 'Skincare');
  const total = tryOnCatalog.length;
  const live = tryOnCatalog.filter((p) => p.status === 'live').length;
  const prototype = tryOnCatalog.filter((p) => p.status === 'prototype').length;
  const comingSoon = tryOnCatalog.filter((p) => p.status === 'coming_soon').length;
  const notSupported = tryOnCatalog.filter((p) => p.status === 'not_supported').length;
  const matchedToCategory = total - notSupported;
  const coveragePct = total > 0 ? Math.round((live / total) * 100) : 0;

  return {
    total,
    live,
    prototype,
    comingSoon,
    notSupported,
    matchedToCategory,
    coveragePct,
  };
}

export function filterCatalogProducts(
  products: CatalogProduct[],
  filter: ProductFilter,
  searchQuery = ''
): CatalogProduct[] {
  const q = searchQuery.trim().toLowerCase();
  return products.filter((item) => {
    if (item.category === 'Skincare') return false;
    if (filter === 'live' && item.status !== 'live') return false;
    if (filter === 'not_supported' && item.status !== 'not_supported') return false;
    if (q) {
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.finish ?? '').toLowerCase().includes(q)
      );
    }
    return true;
  });
}

export interface AnalyticsSummary {
  sessions: number;
  uniqueVisitors: number;
  cameraSessions: number;
  photoUploads: number;
  ordersAfterSession: number;
  purchaseRatePct: number;
  revenueInr: number;
  boughtWhatTried: number;
  abandonedCheckouts: number;
  abandonedValueInr: number;
  checkoutCompletionPct: number;
  reachableByEmail: number;
  engagementPct: number;
  liveCameraPct: number;
  photoUploadPct: number;
  weeklyCounts: { day: string; count: number }[];
}

const WEEK_DAYS = ['F', 'S', 'S', 'M', 'T', 'W', 'T'];

export function computeAnalyticsSummary(
  sessions: TryOnSession[],
  skinScans: SkinScanRecord[],
  scope: AnalyticsScope
): AnalyticsSummary {
  const includeTryOn = scope === 'all' || scope === 'tryon';
  const includeSkin = scope === 'all' || scope === 'skin';

  const relevantTryOn = includeTryOn ? sessions : [];
  const relevantSkin = includeSkin ? skinScans : [];

  const totalSessions =
    scope === 'tryon'
      ? relevantTryOn.length
      : scope === 'skin'
        ? relevantSkin.length
        : relevantTryOn.length + (relevantSkin.length > 0 && relevantSkin.some((s) => !s.id.startsWith('seed-'))
            ? relevantSkin.filter((s) => !s.id.startsWith('seed-')).length
            : 0);

  // Keep baseline parity with Reference 2 when viewing All or Virtual Try-On with untouched seed data
  const cameraCount =
    relevantTryOn.filter((s) => s.mode === 'camera').length +
    (scope === 'skin'
      ? relevantSkin.filter((s) => s.mode === 'camera').length
      : scope === 'all'
        ? relevantSkin.filter((s) => !s.id.startsWith('seed-') && s.mode === 'camera').length
        : 0);

  const uploadCount =
    relevantTryOn.filter((s) => s.mode === 'upload').length +
    (scope === 'skin'
      ? relevantSkin.filter((s) => s.mode === 'upload').length
      : scope === 'all'
        ? relevantSkin.filter((s) => !s.id.startsWith('seed-') && s.mode === 'upload').length
        : 0);

  const newSessionsCount =
    relevantTryOn.filter((s) => !s.id.startsWith('seed-')).length +
    (scope === 'skin' ? 0 : relevantSkin.filter((s) => !s.id.startsWith('seed-')).length);

  const uniqueVisitors =
    scope === 'skin'
      ? Math.max(1, Math.ceil(relevantSkin.length * 0.65))
      : 1 + Math.floor(newSessionsCount / 3);

  const ordersAfterSession =
    scope === 'skin'
      ? Math.max(0, Math.floor(relevantSkin.length * 0.5))
      : relevantTryOn.filter((s) => s.convertedToOrder).length;

  const revenueInr =
    scope === 'skin'
      ? relevantSkin.length * 1490
      : relevantTryOn.reduce((sum, s) => sum + (s.convertedToOrder ? s.orderValueInr : 0), 0);

  const boughtWhatTried =
    scope === 'skin'
      ? Math.max(0, Math.floor(relevantSkin.length * 0.5))
      : relevantTryOn.filter((s) => s.boughtTriedProduct).length;

  const purchaseRatePct =
    totalSessions > 0 ? Math.round((ordersAfterSession / totalSessions) * 100) : 0;

  const abandonedCheckouts = 0;
  const abandonedValueInr = 0;
  const totalCheckouts = ordersAfterSession + abandonedCheckouts;
  const checkoutCompletionPct =
    totalCheckouts > 0 ? Math.round((ordersAfterSession / totalCheckouts) * 100) : 0;

  const triedShadeCount =
    scope === 'skin'
      ? relevantSkin.filter((s) => s.overallScore >= 75).length
      : relevantTryOn.filter((s) => s.triedShade).length;

  const engagementPct =
    totalSessions > 0 ? Math.round((triedShadeCount / totalSessions) * 100) : 0;

  const modeDenom = cameraCount + uploadCount;
  const liveCameraPct = modeDenom > 0 ? Math.round((cameraCount / modeDenom) * 100) : 0;
  const photoUploadPct = modeDenom > 0 ? 100 - liveCameraPct : 0;

  const countsByDay = new Array(7).fill(0);
  if (scope === 'skin') {
    for (const scan of relevantSkin) {
      countsByDay[Math.min(6, Math.max(0, scan.dayIndex))] += 1;
    }
  } else {
    for (const sess of relevantTryOn) {
      countsByDay[Math.min(6, Math.max(0, sess.dayIndex))] += 1;
    }
    if (scope === 'all') {
      for (const scan of relevantSkin) {
        if (!scan.id.startsWith('seed-')) {
          countsByDay[Math.min(6, Math.max(0, scan.dayIndex))] += 1;
        }
      }
    }
  }

  return {
    sessions: totalSessions,
    uniqueVisitors,
    cameraSessions: cameraCount,
    photoUploads: uploadCount,
    ordersAfterSession,
    purchaseRatePct,
    revenueInr,
    boughtWhatTried,
    abandonedCheckouts,
    abandonedValueInr,
    checkoutCompletionPct,
    reachableByEmail: 0,
    engagementPct,
    liveCameraPct,
    photoUploadPct,
    weeklyCounts: WEEK_DAYS.map((day, idx) => ({ day, count: countsByDay[idx] })),
  };
}

export function formatCurrencyINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function generateSkinScanResult(
  concerns: SkinConcern[],
  mode: 'camera' | 'upload',
  sensitivity: 'standard' | 'detailed',
  seedOffset = 0
): SkinScanRecord {
  const hasHydration = concerns.includes('Hydration');
  const hasRedness = concerns.includes('Redness');
  const hasTexture = concerns.includes('Texture');
  const hasTone = concerns.includes('Uneven Tone');
  const hasOil = concerns.includes('Oil Balance');

  const bump = (seedOffset % 3) * 2;
  const hydration = Math.max(58, Math.min(94, (hasHydration ? 69 : 84) + bump));
  const texture = Math.max(60, Math.min(95, (hasTexture ? 71 : 86) + (seedOffset % 2) * 3));
  const rednessBalance = Math.max(62, Math.min(96, (hasRedness ? 70 : 88) - (seedOffset % 2) * 2));
  const oilBalance = Math.max(59, Math.min(93, (hasOil ? 68 : 82) + bump));
  const toneEvenness = Math.max(64, Math.min(95, (hasTone ? 73 : 87) + (seedOffset % 2) * 2));
  const clarity = Math.round((texture + rednessBalance + toneEvenness) / 3);
  const overallScore = Math.round(
    (hydration + texture + rednessBalance + oilBalance + toneEvenness + clarity) / 6
  );

  const skinType: SkinScanRecord['skinType'] = hasRedness
    ? 'Sensitive'
    : hasHydration && !hasOil
      ? 'Dry'
      : hasOil && !hasHydration
        ? 'Oily'
        : concerns.length === 0
          ? 'Normal'
          : 'Combination';

  const statusFor = (score: number): SkinZoneMetric['statusLabel'] =>
    score >= 84 ? 'Optimal' : score >= 74 ? 'Balanced' : 'Needs care';

  const zones: SkinZoneMetric[] = [
    {
      id: 'forehead',
      zone: 'Forehead',
      xPct: 50,
      yPct: 24,
      score: Math.min(96, oilBalance + 4),
      statusLabel: statusFor(Math.min(96, oilBalance + 4)),
      summary: hasOil ? 'Light surface shine detected near the center.' : 'Even moisture barrier across the brow.',
    },
    {
      id: 'tzone',
      zone: 'T-Zone & Nose',
      xPct: 50,
      yPct: 43,
      score: texture,
      statusLabel: statusFor(texture),
      summary: hasTexture ? 'Refined exfoliation recommended twice weekly.' : 'Smooth pore visibility under even lighting.',
    },
    {
      id: 'cheek-left',
      zone: 'Left Cheek',
      xPct: 35,
      yPct: 48,
      score: rednessBalance,
      statusLabel: statusFor(rednessBalance),
      summary: hasRedness ? 'Mild localized warmth noticed on outer cheek.' : 'Calm, balanced tone with steady radiance.',
    },
    {
      id: 'cheek-right',
      zone: 'Right Cheek',
      xPct: 65,
      yPct: 48,
      score: hydration,
      statusLabel: statusFor(hydration),
      summary: hasHydration ? 'Could benefit from ceramide-rich hydration.' : 'Plump, well-hydrated barrier function.',
    },
    {
      id: 'chin',
      zone: 'Chin & Jawline',
      xPct: 50,
      yPct: 62,
      score: toneEvenness,
      statusLabel: statusFor(toneEvenness),
      summary: hasTone ? 'Gentle niacinamide serum helps brighten spots.' : 'Consistent clarity and smooth contour.',
    },
  ];

  if (sensitivity === 'detailed') {
    zones.push({
      id: 'under-eye',
      zone: 'Under-Eye Area',
      xPct: 61,
      yPct: 39,
      score: Math.max(66, hydration - 2),
      statusLabel: statusFor(Math.max(66, hydration - 2)),
      summary: 'Delicate skin area benefits from lightweight peptide hydration.',
    });
  }

  const recommendedProductIds = ['sk-cleanser'];
  if (hasHydration || skinType === 'Dry') recommendedProductIds.push('sk-moisturizer');
  if (hasRedness || hasTone || hasTexture) recommendedProductIds.push('sk-serum');
  recommendedProductIds.push('sk-spf');

  return {
    id: `scan-${Date.now()}-${seedOffset}`,
    timestamp: new Date().toISOString(),
    mode,
    overallScore,
    skinType,
    hydration,
    texture,
    clarity,
    rednessBalance,
    oilBalance,
    toneEvenness,
    focusConcerns: concerns.length > 0 ? concerns : ['Hydration', 'Texture'],
    zones,
    recommendedProductIds: Array.from(new Set(recommendedProductIds)),
    dayIndex: 6, // Latest day (Thursday)
  };
}
