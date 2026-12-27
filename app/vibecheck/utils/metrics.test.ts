import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCatalogStats,
  filterCatalogProducts,
  computeAnalyticsSummary,
  formatCurrencyINR,
  generateSkinScanResult,
} from './metrics';
import {
  INITIAL_PRODUCTS,
  INITIAL_TRYON_SESSIONS,
  INITIAL_SKIN_SCANS,
} from '../data/seedData';

test('computeCatalogStats matches Vibecheck dashboard baseline', () => {
  const stats = computeCatalogStats(INITIAL_PRODUCTS);
  assert.equal(stats.total, 6);
  assert.equal(stats.live, 5);
  assert.equal(stats.prototype, 0);
  assert.equal(stats.comingSoon, 0);
  assert.equal(stats.notSupported, 1);
  assert.equal(stats.matchedToCategory, 5);
  assert.equal(stats.coveragePct, 83);
});

test('filterCatalogProducts filters by live, not_supported, and search query', () => {
  assert.equal(filterCatalogProducts(INITIAL_PRODUCTS, 'all').length, 6);
  assert.equal(filterCatalogProducts(INITIAL_PRODUCTS, 'live').length, 5);
  assert.equal(filterCatalogProducts(INITIAL_PRODUCTS, 'not_supported').length, 1);
  assert.equal(
    filterCatalogProducts(INITIAL_PRODUCTS, 'all', 'burgundy')[0]?.id,
    'prod-burgundy'
  );
});

test('computeAnalyticsSummary matches Reference 2 baseline metrics', () => {
  const summary = computeAnalyticsSummary(INITIAL_TRYON_SESSIONS, INITIAL_SKIN_SCANS, 'all');
  assert.equal(summary.sessions, 3);
  assert.equal(summary.uniqueVisitors, 1);
  assert.equal(summary.cameraSessions, 3);
  assert.equal(summary.photoUploads, 0);
  assert.equal(summary.ordersAfterSession, 1);
  assert.equal(summary.purchaseRatePct, 33);
  assert.equal(summary.revenueInr, 4982);
  assert.equal(summary.boughtWhatTried, 1);
  assert.equal(summary.abandonedCheckouts, 0);
  assert.equal(summary.abandonedValueInr, 0);
  assert.equal(summary.checkoutCompletionPct, 100);
  assert.equal(summary.engagementPct, 0);
  assert.equal(summary.liveCameraPct, 100);
  assert.equal(summary.photoUploadPct, 0);
});

test('computeAnalyticsSummary increments dynamically with new try-on session', () => {
  const updated = [
    ...INITIAL_TRYON_SESSIONS,
    {
      id: 'sess-live-4',
      productId: 'prod-burgundy',
      productName: 'Velvet Kiss Lipstick – Burgundy Wine',
      mode: 'upload' as const,
      triedShade: true,
      dayIndex: 6,
      timestamp: new Date().toISOString(),
      convertedToOrder: false,
      boughtTriedProduct: false,
      orderValueInr: 0,
    },
  ];
  const summary = computeAnalyticsSummary(updated, INITIAL_SKIN_SCANS, 'all');
  assert.equal(summary.sessions, 4);
  assert.equal(summary.photoUploads, 1);
  assert.equal(summary.cameraSessions, 3);
  assert.equal(summary.liveCameraPct, 75);
  assert.equal(summary.photoUploadPct, 25);
  assert.equal(summary.engagementPct, 25);
});

test('formatCurrencyINR formats Indian rupees cleanly', () => {
  assert.equal(formatCurrencyINR(4982), '₹4,982');
  assert.equal(formatCurrencyINR(0), '₹0');
});

test('generateSkinScanResult adapts zones to sensitivity and concerns', () => {
  const std = generateSkinScanResult(['Hydration', 'Redness'], 'camera', 'standard', 0);
  assert.equal(std.zones.length, 5);
  assert.equal(std.skinType, 'Sensitive');
  assert.ok(std.recommendedProductIds.includes('sk-serum'));

  const detailed = generateSkinScanResult(['Oil Balance'], 'upload', 'detailed', 1);
  assert.equal(detailed.zones.length, 6);
  assert.equal(detailed.skinType, 'Oily');
});
