import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  OfficeVideoStage,
  type OfficeVideoStageHandle,
} from './components/OfficeVideoStage';
import { LiquidInputBar } from './components/LiquidInputBar';
import { ChatThread } from './components/ChatThread';
import { BrandLogo } from './components/BrandLogo';
import { PortfolioModal } from './components/PortfolioModal';
import {
  buildChatHistory,
  parseSseChunk,
  type ChatMessage,
  type VideoPhase,
} from './utils/chatHelpers';
import {
  getCopy,
  LOCALE_OPTIONS,
  LOCALE_STORAGE_KEY,
  resolveLocale,
  type Locale,
} from './utils/i18n';
import { type PortfolioVideoItem } from './utils/portfolio';

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window === 'undefined') {
      return 'ka';
    }
    try {
      return resolveLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
    } catch {
      return 'ka';
    }
  });

  const [phase, setPhase] = useState<VideoPhase>(autostart ? 'ready' : 'entering');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [portfolioItem, setPortfolioItem] = useState<PortfolioVideoItem | null>(null);
  const [audioState, setAudioState] = useState<{ isMuted: boolean; isBlocked: boolean }>({
    isMuted: false,
    isBlocked: false,
  });

  const videoStageRef = useRef<OfficeVideoStageHandle | null>(null);
  const lastUserPromptRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const copy = getCopy(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage access restrictions
    }
  }, [locale]);

  const streamAnswer = useCallback(
    async (updatedMessages: ChatMessage[], assistantId: string, activeLocale: Locale) => {
      const activeCopy = getCopy(activeLocale);
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: buildChatHistory(updatedMessages),
            locale: activeLocale,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          let errMessage = activeCopy.connectionError;
          try {
            const errJson = (await response.json()) as { error?: string };
            if (errJson?.error) {
              errMessage = errJson.error;
            }
          } catch {
            // Keep localized default error message
          }
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, text: errMessage, isError: true } : m
            )
          );
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error(activeCopy.streamUnavailableError);
        }

        const decoder = new TextDecoder();
        let carry = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          const chunkText = decoder.decode(value, { stream: true });
          const parsed = parseSseChunk(chunkText, carry);
          carry = parsed.remainder;

          for (const evt of parsed.events) {
            if (evt.type === 'delta' && evt.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, text: m.text + evt.text } : m
                )
              );
            } else if (evt.type === 'error') {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        text: evt.error || activeCopy.responseFailedError,
                        isError: true,
                      }
                    : m
                )
              );
            }
          }
        }
      } catch (error) {
        if ((error as Error)?.name === 'AbortError') {
          return;
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: activeCopy.networkError,
                  isError: true,
                }
              : m
          )
        );
      } finally {
        setIsStreaming(false);
      }
    },
    []
  );

  const handleSend = useCallback(
    (promptText: string) => {
      const userId = `u-${Date.now()}`;
      const assistantId = `a-${Date.now() + 1}`;
      lastUserPromptRef.current = promptText;

      const cleanExisting = messages.filter((m) => !m.isError);
      const nextHistory: ChatMessage[] = [
        ...cleanExisting,
        { id: userId, role: 'user', text: promptText },
      ];
      const withPlaceholder: ChatMessage[] = [
        ...nextHistory,
        { id: assistantId, role: 'model', text: '' },
      ];

      setMessages(withPlaceholder);
      void streamAnswer(nextHistory, assistantId, locale);
    },
    [locale, messages, streamAnswer]
  );

  const handleRetry = useCallback(() => {
    if (isStreaming || !lastUserPromptRef.current) {
      return;
    }
    const cleanWithoutLastError = messages.filter((m) => !m.isError);
    const assistantId = `a-${Date.now()}`;
    setMessages([
      ...cleanWithoutLastError,
      { id: assistantId, role: 'model', text: '' },
    ]);
    void streamAnswer(cleanWithoutLastError, assistantId, locale);
  }, [isStreaming, locale, messages, streamAnswer]);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setMessages([]);
  }, []);

  const handleDiscussProject = useCallback(
    (promptText: string) => {
      setPortfolioItem(null);
      handleSend(promptText);
    },
    [handleSend]
  );

  const showGreeting = messages.length === 0 && (phase === 'greeting' || phase === 'ready');

  return (
    <main
      data-phase={phase}
      data-locale={locale}
      className="relative h-dvh w-screen overflow-hidden select-none"
    >
      <OfficeVideoStage
        ref={videoStageRef}
        autostart={autostart}
        altText={copy.officeAlt}
        onPhaseChange={setPhase}
        onAudioStateChange={setAudioState}
      />

      {/* Top architectural bar: Brand emblem left, sound & subtle 3-language switcher right */}
      <header className="pointer-events-none relative z-30 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <div className="pointer-events-auto">
          <BrandLogo isStreaming={isStreaming} altText={copy.logoAlt} />
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => videoStageRef.current?.toggleGreetingAudio()}
            aria-label={
              audioState.isMuted || audioState.isBlocked
                ? copy.audioUnmuteAriaLabel
                : copy.audioMuteAriaLabel
            }
            title={
              audioState.isMuted || audioState.isBlocked
                ? copy.audioUnmuteAriaLabel
                : copy.audioMuteAriaLabel
            }
            className={`inline-flex h-9.5 w-9.5 items-center justify-center rounded-xl border backdrop-blur-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-amber-300 shadow-[0_10px_28px_-10px_rgba(2,4,10,0.85),inset_0_1px_0_rgba(255,255,255,0.14)] ${
              audioState.isBlocked
                ? 'border-amber-300/45 bg-amber-400/16 text-amber-200 hover:bg-amber-400/24'
                : audioState.isMuted
                  ? 'border-white/14 bg-[#0A0F1A]/68 text-[#94A3B8] hover:text-white hover:bg-white/[0.08]'
                  : 'border-white/14 bg-[#0A0F1A]/68 text-amber-200 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            {audioState.isMuted || audioState.isBlocked ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <div
            role="group"
            aria-label={copy.languageSwitchLabel}
            className="inline-flex items-center gap-0.5 rounded-xl border border-white/14 bg-[#0A0F1A]/68 p-1 backdrop-blur-xl shadow-[0_10px_28px_-10px_rgba(2,4,10,0.85),inset_0_1px_0_rgba(255,255,255,0.14)]"
          >
            {LOCALE_OPTIONS.map((option) => {
              const isSelected = option.id === locale;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-label={option.ariaLabel}
                  aria-pressed={isSelected}
                  data-locale-option={option.id}
                  onClick={() => setLocale(option.id)}
                  className={`h-7.5 min-w-[34px] rounded-lg px-2 text-[11.5px] font-semibold tracking-[0.06em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    isSelected
                      ? 'bg-amber-400/18 text-amber-200 border border-amber-300/35 shadow-[0_0_16px_-6px_rgba(251,191,36,0.55)]'
                      : 'text-[#94A3B8] border border-transparent hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Bottom focal stage: greeting / glassmorphic chat + frosted-glass input dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-4 pb-6 sm:px-6 sm:pb-8">
        <div className="pointer-events-auto w-full max-w-[720px]">
          <AnimatePresence mode="wait">
            {showGreeting && (
              <motion.div
                key={`greeting-${locale}`}
                initial={{ opacity: 0, y: 12, filter: 'blur(5px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="mb-4 sm:mb-5 text-center"
              >
                <div
                  aria-hidden="true"
                  className="mx-auto mb-3 h-px w-14 bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
                />
                <h1 className="greeting-title text-[1.45rem] sm:text-[2.1rem] md:text-[2.4rem] font-semibold text-white">
                  {copy.greeting}
                </h1>
              </motion.div>
            )}
          </AnimatePresence>

          <ChatThread
            locale={locale}
            messages={messages}
            isStreaming={isStreaming}
            onRetry={handleRetry}
            onClear={handleClear}
            onSelectPortfolioItem={setPortfolioItem}
          />

          <LiquidInputBar locale={locale} isStreaming={isStreaming} onSend={handleSend} />
        </div>
      </div>

      <AnimatePresence>
        {portfolioItem && (
          <PortfolioModal
            locale={locale}
            activeItem={portfolioItem}
            onSelectItem={setPortfolioItem}
            onClose={() => setPortfolioItem(null)}
            onDiscussProject={handleDiscussProject}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
