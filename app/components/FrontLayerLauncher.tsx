import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AppView, LauncherCardData } from '../types/vibecheck';
import { TopographicBg } from './TopographicBg';

interface FrontLayerLauncherProps {
  cards: LauncherCardData[];
  storeDomain: string;
  totalProducts: number;
  liveProducts: number;
  coveragePct: number;
  onNavigate: (view: AppView) => void;
}

export function FrontLayerLauncher({
  cards,
  storeDomain,
  totalProducts,
  liveProducts,
  coveragePct,
  onNavigate,
}: FrontLayerLauncherProps) {
  const [activeSlides, setActiveSlides] = useState<Record<string, number>>({
    tryon: 0,
    skin: 0,
    analytics: 0,
  });

  const handleSelectSlide = (cardId: string, slideIdx: number) => {
    setActiveSlides((prev) => ({ ...prev, [cardId]: slideIdx }));
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#f4f6f5] text-[#111a15]">
      {/* Subtle ambient topographic motif echoed from the Storefront theme card */}
      <TopographicBg
        className="fixed inset-x-0 bottom-0 h-[420px] w-full"
        strokeColor="rgba(13, 59, 38, 0.045)"
      />

      {/* Clean 3-zone top bar contract */}
      <header className="relative z-10 border-b border-[#e5ebe7] bg-[#f4f6f5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-6">
          <button
            type="button"
            onClick={() => onNavigate('launcher')}
            className="text-[19px] font-bold tracking-[-0.025em] text-[#0d3b26] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d3b26] rounded-md"
          >
            Vibecheck
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#5c6862]"
          >
            <button
              type="button"
              onClick={() => onNavigate('launcher')}
              className="text-[#0d3b26] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tryon')}
              className="hover:text-[#0d3b26] transition-colors whitespace-nowrap shrink-0"
            >
              Try-On
            </button>
            <button
              type="button"
              onClick={() => onNavigate('skin')}
              className="hover:text-[#0d3b26] transition-colors whitespace-nowrap shrink-0"
            >
              Skin Analyzer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="hover:text-[#0d3b26] transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('tryon')}
            className="rounded-full bg-[#0d3b26] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#145537] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d3b26] focus-visible:ring-offset-2"
          >
            Open Dashboard
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex max-w-[1240px] flex-col px-6 pt-10 pb-12 lg:pt-12 lg:pb-14">
        {/* Focused Editorial Intro */}
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#111a15] [text-wrap:balance]">
            Choose a studio to enter
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#5c6862]">
            Welcome back, <span className="font-medium text-[#111a15]">{storeDomain}</span>. Select Virtual Try-On,
            Skin Analyzer, or Analytics to manage your storefront experience.
          </p>
        </div>

        {/* Iconic Three-Card Front Layer matching Reference 3 in Vibecheck Theme */}
        <section
          aria-label="Workspace studios"
          className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3 md:gap-8 lg:mt-11"
        >
          {cards.map((card) => {
            const slideIdx = activeSlides[card.id] ?? 0;
            const activeSlide = card.slides[slideIdx] ?? card.slides[0];

            return (
              <article
                key={card.id}
                className="group relative flex h-[476px] lg:h-[504px] flex-col justify-end overflow-hidden rounded-[30px] bg-[#0d3b26] vc-front-card-shadow transition-transform duration-300 ease-out hover:-translate-y-1.5"
              >
                {/* Full-bleed studio photography with resilient gradient fallback */}
                <img
                  src={card.imageUrl}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />

                {/* Smooth translucent tinted atmospheric scrim matching the card theme */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, ${card.scrimTop} 0%, ${card.scrimTop} 28%, ${card.scrimMid} 62%, ${card.scrimBottom} 100%)`,
                  }}
                />

                {/* Content Layer */}
                <div className="relative z-10 flex flex-col px-6 pb-6 pt-10">
                  {/* Centered 3-dot visual carousel indicator matching Reference 3 */}
                  <div
                    className="mb-5 flex items-center justify-center gap-1.5"
                    role="tablist"
                    aria-label={`${card.title} previews`}
                  >
                    {card.slides.map((slide, idx) => {
                      const isActive = idx === slideIdx;
                      return (
                        <button
                          key={slide.label}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`${card.title}: ${slide.label}`}
                          onClick={() => handleSelectSlide(card.id, idx)}
                          className={`h-1.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                            isActive ? 'w-5 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Title + right-aligned compact metric label */}
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-[23px] font-bold leading-tight tracking-[-0.02em] text-white">
                      {card.title}
                    </h2>
                    <span className="shrink-0 rounded-full bg-black/35 px-3 py-1 text-[12.5px] font-semibold text-white/95 backdrop-blur-sm tabular-nums whitespace-nowrap">
                      {card.badgeText}
                    </span>
                  </div>

                  {/* Concise description or active slide caption */}
                  <p className="mt-2.5 min-h-[42px] text-[13.5px] leading-[1.48] text-white/80">
                    {slideIdx === 0 ? card.description : activeSlide.caption}
                  </p>

                  {/* Quiet unboxed metadata line */}
                  <div className="mt-4 flex items-center gap-2 text-[12px] font-medium text-white/75">
                    <span>{slideIdx === 0 ? card.meta[0] : activeSlide.label}</span>
                    <span aria-hidden="true" className="text-white/45">
                      ·
                    </span>
                    <span className="tabular-nums">{card.meta[1]}</span>
                  </div>

                  {/* High-contrast full-width white action button matching Reference 3 */}
                  <button
                    type="button"
                    onClick={() => onNavigate(card.targetView)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-[14.5px] font-semibold text-[#0d3b26] transition-all duration-200 hover:bg-[#eff5f1] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d3b26]"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Quiet Storefront Snapshot Row */}
        <footer className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#5c6862]">
          <span className="tabular-nums">{totalProducts} total products</span>
          <span aria-hidden="true" className="text-[#c5cec9]">
            ·
          </span>
          <span className="tabular-nums">{liveProducts} live try-on</span>
          <span aria-hidden="true" className="text-[#c5cec9]">
            ·
          </span>
          <span className="tabular-nums">{coveragePct}% catalog coverage</span>
          <span aria-hidden="true" className="text-[#c5cec9]">
            ·
          </span>
          <button
            type="button"
            onClick={() => onNavigate('config')}
            className="text-[#0d3b26] underline-offset-4 hover:underline"
          >
            Configure categories
          </button>
        </footer>
      </main>
    </div>
  );
}
