import { type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AppView } from '../types/vibecheck';

interface WorkspaceShellProps {
  activeView: AppView;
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

export function WorkspaceShell({
  activeView,
  onNavigate,
  children,
}: WorkspaceShellProps) {
  const currentTitle = activeView === 'launcher' ? 'Overview' : VIEW_TITLES[activeView];

  const handleSelect = (view: AppView) => {
    onNavigate(view);
  };

  return (
    <div className="flex min-h-screen w-full bg-[#f4f6f5]">
      {/* Main Crisp Rounded Viewport matching References 1 & 2 */}
      <div className="flex min-h-screen flex-1 flex-col bg-[#f4f6f5] lg:min-h-screen lg:overflow-hidden">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#e5ebe7] bg-white/95 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex items-center gap-3 min-w-0">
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
