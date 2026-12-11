import { useEffect } from 'react';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { motion } from 'motion/react';
import { getCopy, type Locale } from '../utils/i18n';
import { getPortfolioItems, type PortfolioVideoItem } from '../utils/portfolio';

interface PortfolioModalProps {
  locale: Locale;
  activeItem: PortfolioVideoItem;
  onSelectItem: (item: PortfolioVideoItem) => void;
  onClose: () => void;
  onDiscussProject: (promptText: string) => void;
}

export function PortfolioModal({
  locale,
  activeItem,
  onSelectItem,
  onClose,
  onDiscussProject,
}: PortfolioModalProps) {
  const copy = getCopy(locale);
  const portfolioItems = getPortfolioItems(locale);
  const localizedActiveItem =
    portfolioItems.find((item) => item.id === activeItem.id) ?? activeItem;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0A0F1A]/75 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.985 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="architectural-glass-modal relative flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-4 sm:px-7">
          <div>
            <h2
              id="portfolio-modal-title"
              className="text-base sm:text-lg font-semibold tracking-[0.005em] text-white"
            >
              {copy.portfolioModalTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              {copy.portfolioModalSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.portfolioCloseAriaLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-[#94A3B8] transition-colors hover:border-amber-400/40 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="chat-scroll grid flex-1 gap-6 overflow-y-auto p-5 sm:p-7 lg:grid-cols-[1.45fr_1fr]">
          {/* Active Video Stage */}
          <div className="flex flex-col">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0A0F1A]">
              <video
                key={localizedActiveItem.id}
                src={localizedActiveItem.videoSrc}
                poster={localizedActiveItem.posterSrc}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#94A3B8] tabular-nums">
              <span className="text-amber-300">{localizedActiveItem.indexLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{localizedActiveItem.category}</span>
              <span aria-hidden="true">·</span>
              <span>{localizedActiveItem.durationLabel}</span>
            </div>

            <h3 className="mt-2 text-xl sm:text-2xl font-semibold tracking-[0.004em] leading-snug text-white">
              {localizedActiveItem.title}
            </h3>

            <p className="ka-prose mt-2 text-sm sm:text-[15px] text-[#94A3B8]">
              {localizedActiveItem.summary}
            </p>

            <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs sm:text-[13px] font-medium text-white/90">
                {copy.portfolioOutcomeLabel}{' '}
                <span className="text-amber-300">{localizedActiveItem.outcome}</span>
              </p>

              <button
                type="button"
                onClick={() => onDiscussProject(localizedActiveItem.followUpPrompt)}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] px-4 text-xs sm:text-[13px] font-semibold text-[#0A0F1A] shadow-[0_0_24px_-6px_rgba(245,158,11,0.55)] transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
              >
                <span>{copy.portfolioDiscussCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Playlist Selector */}
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-medium text-[#94A3B8]">
              {copy.portfolioSelectorLabel}
            </p>

            {portfolioItems.map((item) => {
              const isSelected = item.id === localizedActiveItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className={`group flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isSelected
                      ? 'border-amber-400/50 bg-amber-400/[0.08] shadow-[0_0_24px_-12px_rgba(245,158,11,0.4)]'
                      : 'border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="relative flex h-12 w-18 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/12 bg-[#0A0F1A]">
                    <video
                      src={item.videoSrc}
                      muted
                      playsInline
                      preload="metadata"
                      aria-hidden="true"
                      className="h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 flex items-center justify-center bg-[#0A0F1A]/30 ${
                        isSelected ? 'text-amber-300' : 'text-white/80'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] text-[#94A3B8] tabular-nums">
                      <span className={isSelected ? 'text-amber-300 font-semibold' : ''}>
                        {item.indexLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.category}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium leading-snug text-white">
                      {item.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
