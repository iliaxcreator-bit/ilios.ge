interface BrandLogoProps {
  isStreaming?: boolean;
  altText?: string;
}

const ILIOS_LOGO_SRC = '/assets/aistudio/Gemini_Generated_Image_itt39itt39itt39i_33afe3cb.jpeg';

export function BrandLogo({ isStreaming = false, altText = 'ILIOS ლოგო' }: BrandLogoProps) {
  return (
    <div
      data-logo-variant="ilios"
      className="inline-flex items-center gap-3 rounded-2xl border border-white/14 bg-[#0A0F1A]/68 px-2.5 py-1.5 pr-4 backdrop-blur-xl shadow-[0_10px_28px_-10px_rgba(2,4,10,0.85),inset_0_1px_0_rgba(255,255,255,0.16)] whitespace-nowrap shrink-0 select-none"
    >
      <div
        className={`relative h-8 w-8 sm:h-9 sm:w-9 shrink-0 overflow-hidden rounded-[10px] border border-white/16 bg-[#111827] transition-all duration-300 ${
          isStreaming
            ? 'scale-[1.03] border-amber-300/50 shadow-[0_0_20px_-4px_rgba(245,158,11,0.5),0_0_16px_-4px_rgba(56,189,248,0.45)]'
            : 'shadow-[0_0_16px_-6px_rgba(245,158,11,0.35)]'
        }`}
      >
        <img
          src={ILIOS_LOGO_SRC}
          alt={altText}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center scale-[1.22]"
          draggable={false}
        />
      </div>

      <span
        style={{ fontFamily: 'var(--font-display)' }}
        className="text-sm sm:text-[15px] font-semibold tracking-[0.28em] text-white"
      >
        ILIOS
      </span>
    </div>
  );
}
