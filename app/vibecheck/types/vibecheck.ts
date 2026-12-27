export type AppView = 'launcher' | 'tryon' | 'skin' | 'analytics' | 'customers' | 'config' | 'settings';

export type ProductStatus = 'live' | 'prototype' | 'coming_soon' | 'not_supported';

export type ProductCategory = 'Lipstick' | 'Glasses' | 'Headbands' | 'Clothing' | 'Skincare' | 'Unsupported';

export type ProductFilter = 'all' | 'live' | 'not_supported';

export type AnalyticsScope = 'all' | 'tryon' | 'skin';

export type TryOnInputMode = 'camera' | 'upload';

export interface CatalogProduct {
  id: string;
  name: string;
  category: ProductCategory;
  status: ProductStatus;
  priceInr: number;
  imageUrl?: string;
  shadeHex?: string;
  finish?: string;
  subtitle?: string;
  tryOnCount: number;
  skinMatchTags?: string[];
}

export interface CategoryConfigItem {
  id: string;
  letter: string;
  name: ProductCategory;
  status: 'live' | 'prototype' | 'coming_soon';
  tone: 'emerald' | 'blue' | 'amber';
  enabledInStorefront: boolean;
}

export interface TryOnSession {
  id: string;
  productId: string;
  productName: string;
  mode: TryOnInputMode;
  triedShade: boolean;
  dayIndex: number; // 0=F, 1=S, 2=S, 3=M, 4=T, 5=W, 6=T
  timestamp: string;
  convertedToOrder: boolean;
  boughtTriedProduct: boolean;
  orderValueInr: number;
}

export type SkinConcern = 'Hydration' | 'Redness' | 'Texture' | 'Uneven Tone' | 'Oil Balance';

export interface SkinZoneMetric {
  id: string;
  zone: string;
  xPct: number;
  yPct: number;
  score: number;
  statusLabel: 'Optimal' | 'Balanced' | 'Needs care';
  summary: string;
}

export interface SkinScanRecord {
  id: string;
  timestamp: string;
  mode: TryOnInputMode;
  overallScore: number;
  skinType: 'Combination' | 'Dry' | 'Normal' | 'Oily' | 'Sensitive';
  hydration: number;
  texture: number;
  clarity: number;
  rednessBalance: number;
  oilBalance: number;
  toneEvenness: number;
  focusConcerns: SkinConcern[];
  zones: SkinZoneMetric[];
  recommendedProductIds: string[];
  dayIndex: number;
}

export interface StoreSettings {
  storeDomain: string;
  storefrontBlockActive: boolean;
  defaultInputMode: TryOnInputMode;
  autoSaveSessions: boolean;
  skinScanSensitivity: 'standard' | 'detailed';
  requirePhotoConsent: boolean;
}

export interface SkincareProduct {
  id: string;
  name: string;
  step: 'Cleanser' | 'Serum' | 'Moisturizer' | 'SPF';
  priceInr: number;
  keyBenefit: string;
  targetConcerns: SkinConcern[];
  swatchColor: string;
  accentColor: string;
}

export interface LauncherCardSlide {
  label: string;
  caption: string;
}

export interface LauncherCardData {
  id: 'tryon' | 'skin' | 'analytics';
  title: string;
  badgeText: string;
  description: string;
  meta: [string, string];
  ctaLabel: string;
  imageUrl: string;
  scrimTop: string;
  scrimMid: string;
  scrimBottom: string;
  slides: LauncherCardSlide[];
  targetView: AppView;
}
