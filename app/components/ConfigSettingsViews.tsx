import { RotateCcw } from 'lucide-react';
import type { CategoryConfigItem, StoreSettings } from '../types/vibecheck';

interface ConfigurationViewProps {
  categories: CategoryConfigItem[];
  onToggleCategory: (id: string) => void;
  onUpdateStatus: (id: string, status: CategoryConfigItem['status']) => void;
}

export function ConfigurationView({
  categories,
  onToggleCategory,
  onUpdateStatus,
}: ConfigurationViewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#111a15]">
          Configuration
        </h1>
        <p className="mt-1 text-[14px] text-[#5c6862]">
          Control which try-on categories are live on your storefront and manage prototype rollouts.
        </p>
      </div>

      <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow">
        <h2 className="text-[16px] font-semibold text-[#111a15]">Category visibility</h2>
        <ul className="mt-5 divide-y divide-[#eef2ef]">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex flex-col gap-4 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f3ec] text-[14px] font-bold text-[#146c43]">
                  {cat.letter}
                </span>
                <div>
                  <p className="text-[14.5px] font-semibold text-[#111a15]">{cat.name}</p>
                  <p className="text-[12.5px] text-[#5c6862]">
                    {cat.enabledInStorefront ? 'Visible in storefront widget' : 'Hidden from storefront'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="sr-only" htmlFor={`status-${cat.id}`}>
                  {cat.name} status
                </label>
                <select
                  id={`status-${cat.id}`}
                  value={cat.status}
                  onChange={(e) =>
                    onUpdateStatus(cat.id, e.target.value as CategoryConfigItem['status'])
                  }
                  className="rounded-full border border-[#d6ded9] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#111a15] focus:border-[#0d3b26] focus:outline-none"
                >
                  <option value="live">Live</option>
                  <option value="prototype">Prototype</option>
                  <option value="coming_soon">Coming soon</option>
                </select>

                <button
                  type="button"
                  onClick={() => onToggleCategory(cat.id)}
                  aria-pressed={cat.enabledInStorefront}
                  className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                    cat.enabledInStorefront
                      ? 'bg-[#0d3b26] text-white'
                      : 'border border-[#d6ded9] bg-white text-[#111a15] hover:bg-[#f2f6f4]'
                  }`}
                >
                  {cat.enabledInStorefront ? 'Enabled' : 'Enable'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface SettingsViewProps {
  settings: StoreSettings;
  onUpdateSettings: (patch: Partial<StoreSettings>) => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetDemoData,
}: SettingsViewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#111a15]">
          Settings
        </h1>
        <p className="mt-1 text-[14px] text-[#5c6862]">
          Configure default camera preferences, skin analyzer sensitivity, and storefront block placement.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow space-y-5">
          <h2 className="text-[16px] font-semibold text-[#111a15]">Studio defaults</h2>

          <div className="flex items-center justify-between gap-4 border-b border-[#eef2ef] pb-4">
            <div>
              <p className="text-[14px] font-semibold text-[#111a15]">Storefront app block</p>
              <p className="text-[12.5px] text-[#5c6862]">
                Display Try-On &amp; Skin Analyzer button on product pages.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ storefrontBlockActive: !settings.storefrontBlockActive })
              }
              className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                settings.storefrontBlockActive
                  ? 'bg-[#0d3b26] text-white'
                  : 'border border-[#d6ded9] bg-white text-[#111a15]'
              }`}
            >
              {settings.storefrontBlockActive ? 'Active' : 'Paused'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#eef2ef] pb-4">
            <div>
              <p className="text-[14px] font-semibold text-[#111a15]">Default capture mode</p>
              <p className="text-[12.5px] text-[#5c6862]">
                Starting input mode when shoppers open a studio.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-[#e0e7e2] bg-[#f4f6f5] p-1">
              <button
                type="button"
                onClick={() => onUpdateSettings({ defaultInputMode: 'camera' })}
                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                  settings.defaultInputMode === 'camera'
                    ? 'bg-[#0d3b26] text-white'
                    : 'text-[#5c6862]'
                }`}
              >
                Camera
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ defaultInputMode: 'upload' })}
                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                  settings.defaultInputMode === 'upload'
                    ? 'bg-[#0d3b26] text-white'
                    : 'text-[#5c6862]'
                }`}
              >
                Upload
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[14px] font-semibold text-[#111a15]">Skin analyzer detail</p>
              <p className="text-[12.5px] text-[#5c6862]">
                Detailed mode includes the under-eye hydration zone.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-[#e0e7e2] bg-[#f4f6f5] p-1">
              <button
                type="button"
                onClick={() => onUpdateSettings({ skinScanSensitivity: 'standard' })}
                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                  settings.skinScanSensitivity === 'standard'
                    ? 'bg-[#0d3b26] text-white'
                    : 'text-[#5c6862]'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ skinScanSensitivity: 'detailed' })}
                className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                  settings.skinScanSensitivity === 'detailed'
                    ? 'bg-[#0d3b26] text-white'
                    : 'text-[#5c6862]'
                }`}
              >
                Detailed
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[22px] border border-[#e5ebe7] bg-white p-6 vc-panel-shadow">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111a15]">Store connection</h2>
            <p className="mt-2 text-[13.5px] text-[#5c6862]">
              Connected storefront:{' '}
              <span className="font-semibold text-[#111a15]">{settings.storeDomain}</span>
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#5c6862]">
              Session changes, skin scans, routine items, and configuration updates are saved locally in your browser so you can test every studio flow immediately.
            </p>
          </div>

          <div className="mt-6 border-t border-[#eef2ef] pt-5">
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-2 rounded-full border border-[#d6ded9] bg-white px-4 py-2 text-[13px] font-semibold text-[#111a15] transition-colors hover:bg-[#f2f6f4]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset sample metrics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
