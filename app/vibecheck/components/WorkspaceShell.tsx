import { type ReactNode, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  LayoutGrid,
  Menu,
  ScanFace,
  Settings,
  SlidersHorizontal,
  Sparkles,
  UsersRound,
  X,
} from 'lucide-react';
import type { AppView } from '../types/vibecheck';

interface WorkspaceShellProps {
  activeView: AppView;
  storeDomain: string;
  onNavigate: (view: AppView) => void;
  children: ReactNode;
}

const VIEW_TITLES: Record<Exclude<AppView, 'launcher'>, string> = {
  tryon: 'Virtual Try-On',
  skin: 'Skin Analyzer',
  analytics: 'Analytics',
  customers: 'Customers',
  config: 'Configuration',
  settings: 'Settings',
};

const NAV_ITEMS: { id: Exclude<AppView, 'launcher'>; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'tryon', label: 'Virtual Try-On', icon: Sparkles },
  { id: 'skin', label: 'Skin Analyzer', icon: ScanFace },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'customers', label: 'Customers', icon: UsersRound },
  { id: 'config', label: 'Configuration', icon: SlidersHorizontal },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function WorkspaceShell({
  activeView,
  storeDomain,
  onNavigate,
  children,
}: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentTitle = activeView === 'launcher' ? 'Overview' : VIEW_TITLES[activeView];

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen w-full bg-[#121614]">
      {/* Desktop Sidebar echoing the dark sleek Shopify frame from References 1 & 2 */}
      <aside className="hidden w-[236px] shrink-0 flex-col justify-between px-3 py-5 text-[#d7dfda] lg:flex">
        <div>
          <button
            type="button"
            onClick={() => handleSelect('launcher')}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-white transition-colors hover:bg-white/8"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#146c43] text-[13px] font-bold text-white">
              V
            </span>
            <span className="text-[16px] font-bold tracking-[-0.02em]">Vibecheck</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('launcher')}
            className="mt-5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[#9eaba3] transition-colors hover:bg-white/8 hover:text-white"
          >
            <LayoutGrid className="h-4 w-4" />
            All Studios
          </button>

          <nav aria-label="Workspace navigation" className="mt-4 space-y-1">
            <p className="px-3 pb-1.5 text-[11px] font-semibold text-[#75847b]">
              Apps
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2a312d] text-white font-semibold'
                      : 'text-[#aeb9b2] hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 px-3 pt-4">
          <p className="truncate text-[12.5px] font-semibold text-white">{storeDomain}</p>
          <p className="text-[11.5px] text-[#8d9b92]">Storefront workspace</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-[256px] flex-col justify-between bg-[#121614] px-3 py-5 text-[#d7dfda] shadow-2xl">
            <div>
              <div className="flex items-center justify-between px-3">
                <span className="text-[17px] font-bold text-white">Vibecheck</span>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1.5 text-[#aeb9b2] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleSelect('launcher')}
                className="mt-5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#aeb9b2] hover:bg-white/10 hover:text-white"
              >
                <LayoutGrid className="h-4 w-4" />
                All Studios
              </button>
              <nav className="mt-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[#2a312d] text-white font-semibold'
                          : 'text-[#aeb9b2] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-white/10 px-3 pt-4">
              <p className="truncate text-[12.5px] font-semibold text-white">{storeDomain}</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Crisp Rounded Viewport matching References 1 & 2 */}
      <div className="flex min-h-screen flex-1 flex-col bg-[#f4f6f5] lg:my-2 lg:mr-2 lg:min-h-[calc(100vh-16px)] lg:rounded-[20px] lg:overflow-hidden">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#e5ebe7] bg-white/95 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e0e7e2] text-[#111a15] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => handleSelect('launcher')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ded9] bg-white px-3 py-1 text-[12.5px] font-semibold text-[#111a15] transition-colors hover:bg-[#f2f6f4] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Studios
            </button>

            <span aria-hidden="true" className="text-[#c5cec9]">
              /
            </span>
            <span className="truncate text-[13.5px] font-semibold text-[#111a15]">
              {currentTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelect(activeView === 'skin' ? 'tryon' : 'skin')}
              className="rounded-full border border-[#d6ded9] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#111a15] transition-colors hover:bg-[#f2f6f4] whitespace-nowrap shrink-0"
            >
              {activeView === 'skin' ? 'Switch to Try-On' : 'Switch to Skin Analyzer'}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-7 sm:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
