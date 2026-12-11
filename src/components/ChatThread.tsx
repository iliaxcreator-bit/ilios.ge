import { useEffect, useRef } from 'react';
import { Play, RotateCcw, X } from 'lucide-react';
import {
  extractPortfolioDirective,
  isPortfolioQuery,
  parseFormattedSegments,
  type ChatMessage,
} from '../utils/chatHelpers';
import { getCopy, type Locale } from '../utils/i18n';
import { getPortfolioItems, type PortfolioVideoItem } from '../utils/portfolio';

interface ChatThreadProps {
  locale: Locale;
  messages: ChatMessage[];
  isStreaming: boolean;
  onRetry: () => void;
  onClear: () => void;
  onSelectPortfolioItem?: (item: PortfolioVideoItem) => void;
}

export function ChatThread({
  locale,
  messages,
  isStreaming,
  onRetry,
  onClear,
  onSelectPortfolioItem,
}: ChatThreadProps) {
  const copy = getCopy(locale);
  const portfolioItems = getPortfolioItems(locale);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isStreaming]);

  if (messages.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={copy.chatRegionLabel}
      className="liquid-chat-panel w-full max-w-[720px] mx-auto mb-3.5 rounded-[22px] overflow-hidden transition-all duration-300"
    >
      <div className="flex items-center justify-between border-b border-white/12 px-4 py-2.5 sm:px-5">
        <div className="inline-flex items-center gap-2.5">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_itt39itt39itt39i_33afe3cb.jpeg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="h-4.5 w-4.5 rounded-[5px] object-cover scale-110 ring-1 ring-white/20"
          />
          <span className="text-xs font-medium tracking-[0.01em] text-white">
            {copy.strategistName}
          </span>
          {isStreaming && (
            <span
              aria-label={copy.streamingAriaLabel}
              className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#818CF8] shadow-[0_0_10px_rgba(56,189,248,0.85)]"
            />
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label={copy.clearChatAriaLabel}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
        >
          <X className="h-3.5 w-3.5" />
          <span>{copy.clearChat}</span>
        </button>
      </div>

      <div
        ref={scrollRef}
        className="chat-scroll max-h-[38dvh] sm:max-h-[40vh] overflow-y-auto px-4 py-3.5 sm:px-5 space-y-3"
      >
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const isThinking = !isUser && isStreaming && msg.text.length === 0;
          const prevUserMsg =
            idx > 0 && messages[idx - 1]?.role === 'user' ? messages[idx - 1].text : '';

          const { cleanText, hasDirective } = isUser
            ? { cleanText: msg.text, hasDirective: false }
            : extractPortfolioDirective(msg.text);

          const showInlinePortfolio =
            !isUser &&
            !msg.isError &&
            !isThinking &&
            Boolean(onSelectPortfolioItem) &&
            (hasDirective || isPortfolioQuery(prevUserMsg));

          const segments = parseFormattedSegments(cleanText);

          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={
                  isUser
                    ? 'ka-prose max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-[#38BDF8]/16 via-[#818CF8]/14 to-[#111827]/80 border border-white/15 px-4 py-2.5 text-[14.5px] sm:text-[15px] text-white shadow-[0_0_20px_-10px_rgba(56,189,248,0.3)]'
                    : msg.isError
                      ? 'ka-prose max-w-[92%] rounded-2xl rounded-bl-md bg-rose-950/60 border border-rose-300/30 px-4 py-2.5 text-[14.5px] text-rose-100'
                      : 'ka-prose max-w-[92%] rounded-2xl rounded-bl-md bg-[#0A0F1A]/82 border border-white/12 px-4 py-3 text-[14.5px] sm:text-[15px] text-white/95'
                }
              >
                {isThinking ? (
                  <p className="text-sm font-medium bg-gradient-to-r from-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent">
                    {copy.thinking}
                  </p>
                ) : (
                  <>
                    <p className="whitespace-pre-wrap">
                      {segments.map((seg, segIdx) =>
                        seg.bold ? (
                          <strong key={segIdx} className="font-semibold text-amber-200">
                            {seg.text}
                          </strong>
                        ) : (
                          <span key={segIdx}>{seg.text}</span>
                        )
                      )}
                    </p>

                    {showInlinePortfolio && onSelectPortfolioItem && (
                      <div
                        aria-label={copy.inlinePortfolioSectionLabel}
                        className="mt-3 border-t border-white/10 pt-3"
                      >
                        <p className="mb-2 text-[11px] font-medium text-[#94A3B8]">
                          {copy.inlinePortfolioHeading}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {portfolioItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectPortfolioItem(item)}
                              className="group flex items-center gap-3 rounded-xl border border-white/12 bg-[#111827]/75 p-2 text-left transition-all duration-200 hover:border-amber-400/50 hover:bg-[#111827] focus-visible:outline-2 focus-visible:outline-amber-400"
                            >
                              <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-white/12 bg-[#0A0F1A]">
                                <video
                                  src={item.videoSrc}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  aria-hidden="true"
                                  className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 flex items-center justify-center bg-[#0A0F1A]/35 text-amber-300"
                                >
                                  <Play className="h-3.5 w-3.5 fill-current" />
                                </span>
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="block text-[10.5px] font-medium text-amber-300/90 tabular-nums">
                                  {item.indexLabel} · {item.durationLabel}
                                </span>
                                <span className="mt-0.5 block truncate text-xs font-semibold text-white">
                                  {item.title}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {msg.isError && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{copy.retry}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
