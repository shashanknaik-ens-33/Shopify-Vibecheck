import type {
  CatalogProduct,
  CategoryConfigItem,
  LauncherCardData,
  SkincareProduct,
  SkinScanRecord,
  StoreSettings,
  TryOnSession,
} from '../types/vibecheck';
import { generateSkinScanResult } from '../utils/metrics';

// Exact generated asset paths from Phase 1
export const ASSETS = {
  cardTryOn: '/src/assets/images/card_virtual_tryon_1798095790754.jpg',
  cardSkin: '/src/assets/images/card_skin_analyzer_1798095793085.jpg',
  cardAnalytics: '/src/assets/images/card_storefront_analytics_1798095790899.jpg',
  modelPortrait: '/src/assets/images/model_tryon_portrait_1798095792926.jpg',
  productBurgundy: '/src/assets/images/product_lipstick_burgundy_1798095792332.jpg',
  productRed: '/src/assets/images/product_lipstick_red_1798095794157.jpg',
};

export const INITIAL_PRODUCTS: CatalogProduct[] = [
  {
    id: 'prod-snowboard',
    name: 'Red Snowboard',
    category: 'Unsupported',
    status: 'not_supported',
    priceInr: 18990,
    tryOnCount: 0,
  },
  {
    id: 'prod-burgundy',
    name: 'Velvet Kiss Lipstick – Burgundy Wine',
    category: 'Lipstick',
    status: 'live',
    priceInr: 2491,
    imageUrl: ASSETS.productBurgundy,
    shadeHex: '#631D32',
    finish: 'Velvet Matte',
    tryOnCount: 2,
  },
  {
    id: 'prod-classic-red',
    name: 'Velvet Kiss Lipstick – Classic Red',
    category: 'Lipstick',
    status: 'live',
    priceInr: 2491,
    imageUrl: ASSETS.productRed,
    shadeHex: '#9E1B24',
    finish: 'Velvet Matte',
    tryOnCount: 1,
  },
  {
    id: 'prod-rose-velvet',
    name: 'Velvet Kiss Lipstick – Rose Velvet',
    category: 'Lipstick',
    status: 'live',
    priceInr: 2290,
    shadeHex: '#B6636C',
    finish: 'Soft Satin',
    tryOnCount: 0,
  },
  {
    id: 'prod-mauve-mist',
    name: 'Velvet Kiss Lipstick – Mauve Mist',
    category: 'Lipstick',
    status: 'live',
    priceInr: 2290,
    shadeHex: '#8E5A68',
    finish: 'Cream Matte',
    tryOnCount: 0,
  },
  {
    id: 'prod-coral-satin',
    name: 'Velvet Kiss Lipstick – Coral Satin',
    category: 'Lipstick',
    status: 'live',
    priceInr: 2290,
    shadeHex: '#C55B4B',
    finish: 'Luminous Satin',
    tryOnCount: 0,
  },
];

export const INITIAL_CATEGORIES: CategoryConfigItem[] = [
  {
    id: 'cat-lipstick',
    letter: 'L',
    name: 'Lipstick',
    status: 'live',
    tone: 'emerald',
    enabledInStorefront: true,
  },
  {
    id: 'cat-glasses',
    letter: 'G',
    name: 'Glasses',
    status: 'prototype',
    tone: 'blue',
    enabledInStorefront: false,
  },
  {
    id: 'cat-headbands',
    letter: 'H',
    name: 'Headbands',
    status: 'coming_soon',
    tone: 'amber',
    enabledInStorefront: false,
  },
  {
    id: 'cat-clothing',
    letter: 'C',
    name: 'Clothing',
    status: 'coming_soon',
    tone: 'amber',
    enabledInStorefront: false,
  },
];

// Matches Reference 1 & Reference 2 exact baseline:
// Sessions: 3 (M=1, W=1, T=1), Camera=3, Photo=0, Orders=1, Revenue=₹4,982, Bought tried=1
export const INITIAL_TRYON_SESSIONS: TryOnSession[] = [
  {
    id: 'seed-sess-1',
    productId: 'prod-burgundy',
    productName: 'Velvet Kiss Lipstick – Burgundy Wine',
    mode: 'camera',
    triedShade: false,
    dayIndex: 3, // Monday
    timestamp: '2026-12-20T14:22:00.000Z',
    convertedToOrder: true,
    boughtTriedProduct: true,
    orderValueInr: 4982,
  },
  {
    id: 'seed-sess-2',
    productId: 'prod-classic-red',
    productName: 'Velvet Kiss Lipstick – Classic Red',
    mode: 'camera',
    triedShade: false,
    dayIndex: 5, // Wednesday
    timestamp: '2026-12-22T10:15:00.000Z',
    convertedToOrder: false,
    boughtTriedProduct: false,
    orderValueInr: 0,
  },
  {
    id: 'seed-sess-3',
    productId: 'prod-burgundy',
    productName: 'Velvet Kiss Lipstick – Burgundy Wine',
    mode: 'camera',
    triedShade: false,
    dayIndex: 6, // Thursday
    timestamp: '2026-12-23T16:40:00.000Z',
    convertedToOrder: false,
    boughtTriedProduct: false,
    orderValueInr: 0,
  },
];

export const INITIAL_SKIN_SCANS: SkinScanRecord[] = [
  {
    ...generateSkinScanResult(['Hydration', 'Texture'], 'camera', 'standard', 0),
    id: 'seed-scan-1',
    dayIndex: 4,
    timestamp: '2026-12-21T11:30:00.000Z',
  },
  {
    ...generateSkinScanResult(['Redness'], 'camera', 'standard', 1),
    id: 'seed-scan-2',
    dayIndex: 6,
    timestamp: '2026-12-23T09:10:00.000Z',
  },
];

export const SKINCARE_CATALOG: SkincareProduct[] = [
  {
    id: 'sk-cleanser',
    name: 'Botanical Calm Gel Cleanser',
    step: 'Cleanser',
    priceInr: 1190,
    keyBenefit: 'pH-balanced cleanse with green tea & oat amino acids',
    targetConcerns: ['Hydration', 'Oil Balance', 'Redness'],
    swatchColor: '#DCE8E0',
    accentColor: '#16603C',
  },
  {
    id: 'sk-serum',
    name: 'Niacinamide 5% Clarity Serum',
    step: 'Serum',
    priceInr: 1650,
    keyBenefit: 'Refines visible texture and evens post-blemish tone',
    targetConcerns: ['Texture', 'Uneven Tone', 'Redness', 'Oil Balance'],
    swatchColor: '#E8ECE6',
    accentColor: '#0D3B26',
  },
  {
    id: 'sk-moisturizer',
    name: 'Ceramide Cloud Barrier Cream',
    step: 'Moisturizer',
    priceInr: 1890,
    keyBenefit: 'Locks in 24-hour moisture with squalane & centella',
    targetConcerns: ['Hydration', 'Redness'],
    swatchColor: '#F1EFEA',
    accentColor: '#2B5B45',
  },
  {
    id: 'sk-spf',
    name: 'Invisible Dew Fluid SPF 50',
    step: 'SPF',
    priceInr: 1390,
    keyBenefit: 'Weightless broad-spectrum shield with zero white cast',
    targetConcerns: ['Uneven Tone', 'Hydration', 'Texture'],
    swatchColor: '#F4F1E5',
    accentColor: '#3C5F4A',
  },
];

export const INITIAL_SETTINGS: StoreSettings = {
  storeDomain: 'enstesting-g84wcckv',
  storefrontBlockActive: true,
  defaultInputMode: 'camera',
  autoSaveSessions: true,
  skinScanSensitivity: 'standard',
  requirePhotoConsent: true,
};

export function buildLauncherCards(liveCount: number, revenueLabel: string, scanCount: number): LauncherCardData[] {
  return [
    {
      id: 'tryon',
      title: 'Virtual Try-On',
      badgeText: `${liveCount} Live`,
      description:
        'Let shoppers preview lipstick shades, eyewear prototypes, and apparel directly from camera or photo upload.',
      meta: ['Lipstick Live', 'Camera & Photo'],
      ctaLabel: 'Open Try-On',
      imageUrl: ASSETS.cardTryOn,
      scrimTop: 'rgba(13, 59, 38, 0.04)',
      scrimMid: 'rgba(13, 66, 41, 0.78)',
      scrimBottom: 'rgba(9, 43, 27, 0.97)',
      targetView: 'tryon',
      slides: [
        { label: 'Lipstick Shades', caption: '5 Velvet Kiss shades ready for live swatch preview.' },
        { label: 'Eyewear Prototype', caption: 'Configure frames and test fit inside your catalog.' },
        { label: 'Quick Camera Test', caption: 'Preview exactly what storefront shoppers experience.' },
      ],
    },
    {
      id: 'skin',
      title: 'Skin Analyzer',
      badgeText: 'New',
      description:
        'Scan hydration, texture, redness, and clarity zones to recommend tailored skincare routines in seconds.',
      meta: [`${scanCount} Scans`, 'Routine Match'],
      ctaLabel: 'Open Skin Analyzer',
      imageUrl: ASSETS.cardSkin,
      scrimTop: 'rgba(14, 62, 57, 0.04)',
      scrimMid: 'rgba(15, 68, 62, 0.78)',
      scrimBottom: 'rgba(10, 42, 39, 0.97)',
      targetView: 'skin',
      slides: [
        { label: 'Facial Zone Scan', caption: 'Evaluate forehead, T-zone, cheeks, and jawline.' },
        { label: 'Concern Mapping', caption: 'Balance hydration, redness, pores, and tone evenness.' },
        { label: 'Routine Builder', caption: 'Pair findings with matched catalog skincare steps.' },
      ],
    },
    {
      id: 'analytics',
      title: 'Storefront Analytics',
      badgeText: revenueLabel,
      description:
        'Monitor try-on sessions, skin scans, conversion rates, recovered checkouts, and live catalog coverage.',
      meta: ['Last 30 days', 'Live Funnel'],
      ctaLabel: 'View Analytics',
      imageUrl: ASSETS.cardAnalytics,
      scrimTop: 'rgba(20, 38, 30, 0.06)',
      scrimMid: 'rgba(20, 39, 30, 0.8)',
      scrimBottom: 'rgba(12, 24, 19, 0.97)',
      targetView: 'analytics',
      slides: [
        { label: '30-Day Revenue', caption: 'Measure orders attributed to interactive sessions.' },
        { label: 'Engagement Gauge', caption: 'Compare live camera tries against photo uploads.' },
        { label: 'Checkout Recovery', caption: 'Track completion rate and abandoned cart value.' },
      ],
    },
  ];
}
