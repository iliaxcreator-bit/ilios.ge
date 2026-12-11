import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { validatePrompt } from '../utils/chatHelpers';
import { getCopy, type Locale } from '../utils/i18n';

interface LiquidInputBarProps {
  locale: Locale;
  isStreaming: boolean;
  onSend: (text: string) => void;
}

export function LiquidInputBar({ locale, isStreaming, onSend }: LiquidInputBarProps) {
  const copy = getCopy(locale);
  const [value, setValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [keyPulse, setKeyPulse] = useState(false);

  const formRef = useRef<HTMLFormElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const pulseTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [value, locale]);

  useEffect(() => {
    setValidationError(null);
  }, [locale]);

  useEffect(() => {
    return () => {
      if (pulseTimeoutRef.current !== null) {
        window.clearTimeout(pulseTimeoutRef.current);
      }
    };
  }, []);

  const triggerPulse = () => {
    setKeyPulse(true);
    if (pulseTimeoutRef.current !== null) {
      window.clearTimeout(pulseTimeoutRef.current);
    }
    pulseTimeoutRef.current = window.setTimeout(() => {
      setKeyPulse(false);
    }, 220);
  };

  const submitValue = () => {
    if (isStreaming) {
      return;
    }
    const check = validatePrompt(value, locale);
    if (!check.valid) {
      setValidationError(check.error ?? copy.promptEmptyError);
      return;
    }
    setValidationError(null);
    setValue('');
    onSend(check.cleaned);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitValue();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitValue();
    }
  };

  const handlePointerMove = (e: MouseEvent<HTMLFormElement>) => {
    const el = formRef.current;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${x.toFixed(1)}%`);
    el.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  const hasText = value.trim().length > 0;

  return (
    <div className="w-full max-w-[720px] mx-auto">
      <div
        className="liquid-wrapper relative"
        data-active={isStreaming || hasText ? 'true' : 'false'}
      >
        <div className="liquid-glow-halo" aria-hidden="true" />

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          onMouseMove={handlePointerMove}
          data-active={isStreaming || hasText ? 'true' : 'false'}
          data-pulse={keyPulse ? 'true' : 'false'}
          data-streaming={isStreaming ? 'true' : 'false'}
          className="liquid-shell relative z-10 overflow-hidden px-3.5 py-2.5 sm:px-4 sm:py-2.5"
        >
          {/* Crisp top architectural meniscus highlight */}
          <div
            className="pointer-events-none absolute inset-x-10 top-0 h-px overflow-hidden opacity-90"
            aria-hidden="true"
          >
            <div className="liquid-meniscus-line h-full w-full" />
          </div>

          {/* Subtle ambient reflection caustics */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
            aria-hidden="true"
          >
            <div className="absolute -left-10 -top-12 h-28 w-52 rounded-full bg-amber-400/10 blur-2xl" />
            <div className="absolute -bottom-12 right-8 h-28 w-44 rounded-full bg-sky-400/8 blur-2xl" />
          </div>

          <div className="relative z-10 flex min-h-[54px] items-end gap-3">
            <label htmlFor="agency-chat-input" className="sr-only">
              {copy.inputLabel}
            </label>
            <textarea
              ref={textareaRef}
              id="agency-chat-input"
              rows={1}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                triggerPulse();
                if (validationError) {
                  setValidationError(null);
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder={copy.inputPlaceholder}
              autoComplete="off"
              disabled={isStreaming}
              className="chat-scroll ka-prose min-w-0 flex-1 resize-none bg-transparent px-2 sm:px-3 py-3 text-[13.5px] sm:text-[15.5px] font-medium tracking-normal text-white placeholder:truncate placeholder:font-normal placeholder:tracking-normal placeholder:text-[#94A3B8]/90 focus:outline-none disabled:opacity-65 max-h-[132px]"
            />

            <button
              type="submit"
              disabled={isStreaming}
              aria-label={copy.sendAriaLabel}
              className={`liquid-send-orb mb-1 flex h-10.5 w-10.5 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-[14px] text-[#0A0F1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:cursor-not-allowed disabled:opacity-60 ${
                hasText ? 'scale-[1.03]' : ''
              }`}
            >
              {isStreaming ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin text-[#0A0F1A]" />
              ) : (
                <ArrowUp className="h-4.5 w-4.5 stroke-[2.5]" />
              )}
            </button>
          </div>
        </form>
      </div>

      {validationError && (
        <p
          role="status"
          className="ka-prose mt-2.5 text-center text-xs font-medium text-amber-300 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]"
        >
          {validationError}
        </p>
      )}
    </div>
  );
}
