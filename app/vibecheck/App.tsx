import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import type {
  AppView,
  CatalogProduct,
  CategoryConfigItem,
  SkinScanRecord,
  StoreSettings,
  TryOnInputMode,
  TryOnSession,
} from './types/vibecheck';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_SKIN_SCANS,
  INITIAL_TRYON_SESSIONS,
  buildLauncherCards,
} from './data/seedData';
import {
  computeAnalyticsSummary,
  computeCatalogStats,
  formatCurrencyINR,
} from './utils/metrics';
import { FrontLayerLauncher } from './components/FrontLayerLauncher';
import { WorkspaceShell } from './components/WorkspaceShell';
import { TryOnDashboard } from './components/TryOnDashboard';
import { LiveTryOnModal } from './components/LiveTryOnModal';
import { SkinAnalyzerView } from './components/SkinAnalyzerView';
import { AnalyticsView } from './components/AnalyticsView';
import { ConfigurationView, SettingsView } from './components/ConfigSettingsViews';
import CustomerTable from '../components/dashboard/CustomerTable.jsx';
import { useNavigate } from 'react-router';

const STORAGE_KEY = 'vibecheck_app_state_v1';

interface PersistedState {
  products: CatalogProduct[];
  categories: CategoryConfigItem[];
  sessions: TryOnSession[];
  skinScans: SkinScanRecord[];
  routineIds: string[];
  settings: StoreSettings;
}

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      sessions: INITIAL_TRYON_SESSIONS,
      skinScans: INITIAL_SKIN_SCANS,
      routineIds: ['sk-cleanser', 'sk-serum'],
      settings: INITIAL_SETTINGS,
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        products: INITIAL_PRODUCTS,
        categories: INITIAL_CATEGORIES,
        sessions: INITIAL_TRYON_SESSIONS,
        skinScans: INITIAL_SKIN_SCANS,
        routineIds: ['sk-cleanser', 'sk-serum'],
        settings: INITIAL_SETTINGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : INITIAL_PRODUCTS,
      categories: Array.isArray(parsed.categories) ? parsed.categories : INITIAL_CATEGORIES,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : INITIAL_TRYON_SESSIONS,
      skinScans: Array.isArray(parsed.skinScans) ? parsed.skinScans : INITIAL_SKIN_SCANS,
      routineIds: Array.isArray(parsed.routineIds) ? parsed.routineIds : ['sk-cleanser', 'sk-serum'],
      settings: parsed.settings ? { ...INITIAL_SETTINGS, ...parsed.settings } : INITIAL_SETTINGS,
    };
  } catch {
    return {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      sessions: INITIAL_TRYON_SESSIONS,
      skinScans: INITIAL_SKIN_SCANS,
      routineIds: ['sk-cleanser', 'sk-serum'],
      settings: INITIAL_SETTINGS,
    };
  }
}

function resolveInitialView(): AppView {
  if (typeof window === 'undefined') return 'launcher';
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view');
  if (
    viewParam === 'tryon' ||
    viewParam === 'skin' ||
    viewParam === 'analytics' ||
    viewParam === 'customers' ||
    viewParam === 'config' ||
    viewParam === 'settings'
  ) {
    return viewParam;
  }
  if (params.get('autostart') === '1') {
    return 'tryon';
  }
  return 'launcher';
}

export default function App({ customerData, initialView }) {
  const navigate = useNavigate();
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [view, setView] = useState<AppView>(initialView ?? resolveInitialView);
  const [isTryOnModalOpen, setIsTryOnModalOpen] = useState(false);
  const [activeTryOnProduct, setActiveTryOnProduct] = useState<CatalogProduct | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  const catalogStats = useMemo(() => computeCatalogStats(state.products), [state.products]);
  const analyticsAll = useMemo(
    () => computeAnalyticsSummary(state.sessions, state.skinScans, 'all'),
    [state.sessions, state.skinScans]
  );

  const launcherCards = useMemo(
    () =>
      buildLauncherCards(
        catalogStats.live,
        formatCurrencyINR(analyticsAll.revenueInr),
        state.skinScans.length
      ),
    [catalogStats.live, analyticsAll.revenueInr, state.skinScans.length]
  );

  const handleOpenTryOn = (product?: CatalogProduct) => {
    setActiveTryOnProduct(product ?? null);
    setIsTryOnModalOpen(true);
  };

  const handleSyncProducts = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    window.setTimeout(() => {
      setIsSyncing(false);
      showToast(`Catalog synced · ${catalogStats.total} products up to date`);
    }, 750);
  };

  const handleSaveTryOnSession = (product: CatalogProduct, mode: TryOnInputMode) => {
    const newSession: TryOnSession = {
      id: `live-sess-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      mode,
      triedShade: true,
      dayIndex: 6, // Thursday
      timestamp: new Date().toISOString(),
      convertedToOrder: false,
      boughtTriedProduct: false,
      orderValueInr: 0,
    };

    setState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, newSession],
      products: prev.products.map((p) =>
        p.id === product.id ? { ...p, tryOnCount: p.tryOnCount + 1 } : p
      ),
    }));
    showToast(`Saved try-on session for ${product.name.replace('Velvet Kiss Lipstick – ', '')}`);
  };

  const handleCompleteSkinScan = (scan: SkinScanRecord) => {
    setState((prev) => ({
      ...prev,
      skinScans: [...prev.skinScans, scan],
    }));
    showToast(`Skin analysis complete · Score ${scan.overallScore}/100`);
  };

  const handleToggleRoutineProduct = (productId: string) => {
    setState((prev) => {
      const exists = prev.routineIds.includes(productId);
      const next = exists
        ? prev.routineIds.filter((id) => id !== productId)
        : [...prev.routineIds, productId];
      return { ...prev, routineIds: next };
    });
  };

  const handleToggleCategory = (id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === id ? { ...c, enabledInStorefront: !c.enabledInStorefront } : c
      ),
    }));
    showToast('Category visibility updated');
  };

  const handleUpdateCategoryStatus = (id: string, status: CategoryConfigItem['status']) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
    showToast('Category rollout status updated');
  };

  const handleUpdateSettings = (patch: Partial<StoreSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    showToast('Settings saved');
  };

  const handleResetDemoData = () => {
    const fresh: PersistedState = {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      sessions: INITIAL_TRYON_SESSIONS,
      skinScans: INITIAL_SKIN_SCANS,
      routineIds: ['sk-cleanser', 'sk-serum'],
      settings: INITIAL_SETTINGS,
    };
    setState(fresh);
    showToast('Sample storefront metrics restored');
  };

  const handleNavigate = (nextView: AppView) => {
    const routeByView: Partial<Record<AppView, string>> = {
      launcher: '/app',
      analytics: '/app/analytics',
      customers: '/app/customers',
      config: '/app/configuration',
      settings: '/app/settings',
      tryon: '/app/tryon',
      skin: '/app/skin',
    };
    const route = routeByView[nextView];
    if (route) {
      navigate(route);
      return;
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {view === 'launcher' ? (
        <FrontLayerLauncher
          cards={launcherCards}
          storeDomain={state.settings.storeDomain}
          totalProducts={catalogStats.total}
          liveProducts={catalogStats.live}
          coveragePct={catalogStats.coveragePct}
          onNavigate={handleNavigate}
        />
      ) : (
        <WorkspaceShell
          activeView={view}
          storeDomain={state.settings.storeDomain}
          onNavigate={handleNavigate}
        >
          {view === 'tryon' && (
            <TryOnDashboard
              storeDomain={state.settings.storeDomain}
              products={state.products}
              categories={state.categories}
              weeklyData={analyticsAll.weeklyCounts}
              isSyncing={isSyncing}
              onSyncProducts={handleSyncProducts}
              onOpenTryOn={handleOpenTryOn}
              onNavigate={handleNavigate}
            />
          )}

          {view === 'skin' && (
            <SkinAnalyzerView
              scans={state.skinScans}
              settings={state.settings}
              routineIds={state.routineIds}
              onCompleteScan={handleCompleteSkinScan}
              onToggleRoutineProduct={handleToggleRoutineProduct}
              onNavigate={handleNavigate}
            />
          )}

          {view === 'analytics' && (
            <AnalyticsView
              sessions={state.sessions}
              skinScans={state.skinScans}
              products={state.products}
            />
          )}

          {view === 'customers' && (
            <section className="vc-card vc-span-all">
              <CustomerTable
                rows={customerData?.rows ?? []}
                error={customerData?.error ?? null}
              />
            </section>
          )}

          {view === 'config' && (
            <ConfigurationView
              categories={state.categories}
              onToggleCategory={handleToggleCategory}
              onUpdateStatus={handleUpdateCategoryStatus}
            />
          )}

          {view === 'settings' && (
            <SettingsView
              settings={state.settings}
              onUpdateSettings={handleUpdateSettings}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </WorkspaceShell>
      )}

      <LiveTryOnModal
        isOpen={isTryOnModalOpen}
        products={state.products}
        initialProduct={activeTryOnProduct}
        defaultMode={state.settings.defaultInputMode}
        onClose={() => setIsTryOnModalOpen(false)}
        onSaveSession={handleSaveTryOnSession}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0a291a] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xl"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#19784c]">
            <Check className="h-3 w-3 stroke-[2.75]" />
          </span>
          {toast}
        </div>
      )}
    </>
  );
}
