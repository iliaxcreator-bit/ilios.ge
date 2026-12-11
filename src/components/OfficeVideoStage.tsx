import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { type VideoPhase } from '../utils/chatHelpers';
import {
  computeCrossfadeAlpha,
  computeLoopTiming,
  DEFAULT_CROSSFADE_SECONDS,
  getStandbyIndex,
  resolveNextStageStep,
  resolveStageStepSrc,
} from '../utils/videoLoop';

export interface OfficeVideoStageHandle {
  toggleGreetingAudio: () => void;
}

interface OfficeVideoStageProps {
  autostart: boolean;
  altText: string;
  onPhaseChange: (phase: VideoPhase) => void;
  onAudioStateChange?: (state: { isMuted: boolean; isBlocked: boolean }) => void;
}

const OFFICE_PHOTO_SRC =
  '/assets/aistudio/Gemini_Generated_Image_4y09gh4y09gh4y09_db7b8990.jpeg';

const CLIP_ENTRY_SIT =
  '/assets/aistudio/__________________________________86b95152_t1.2-3_8bc67045.mp4';
const CLIP_GREETING_SPEECH =
  '/assets/aistudio/Georgian_speech_synthesis_config__e1a80ce8_4f40b588.mp4';
const CLIP_BREATHING =
  '/assets/aistudio/Person_breathing_and_blinking_7da2ca90_93ebc8f7.mp4';
const CLIP_BLINKING_ALT =
  '/assets/aistudio/Creating_person_blinking_and_bre__8bd1e064_0c04fad6.mp4';

const INTRO_VIDEO_CLIPS = [CLIP_ENTRY_SIT, CLIP_GREETING_SPEECH] as const;

const PHASE_ORDER: Record<VideoPhase, number> = {
  entering: 0,
  greeting: 1,
  ready: 2,
};

// Varied idle sequence: 2x breathing then alt, then 1x breathing then alt
const IDLE_VIDEO_PLAYLIST = [
  CLIP_BREATHING,
  CLIP_BREATHING,
  CLIP_BLINKING_ALT,
  CLIP_BREATHING,
  CLIP_BLINKING_ALT,
] as const;

export const OfficeVideoStage = forwardRef<
  OfficeVideoStageHandle,
  OfficeVideoStageProps
>(function OfficeVideoStage(
  { autostart, altText, onPhaseChange, onAudioStateChange },
  ref
) {
  const initialIntroStep = -INTRO_VIDEO_CLIPS.length;

  const videoARef = useRef<HTMLVideoElement | null>(null);
  const videoBRef = useRef<HTMLVideoElement | null>(null);
  const activeIndexRef = useRef<0 | 1>(0);
  const stageStepRef = useRef<number>(autostart ? 0 : initialIntroStep);
  const forcedNextStepRef = useRef<number | null>(null);
  const crossfadingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const userMutedRef = useRef(false);
  const audioBlockedRef = useRef(false);
  const phaseRef = useRef<VideoPhase>(autostart ? 'ready' : 'entering');

  const onPhaseChangeRef = useRef(onPhaseChange);
  onPhaseChangeRef.current = onPhaseChange;
  const onAudioStateChangeRef = useRef(onAudioStateChange);
  onAudioStateChangeRef.current = onAudioStateChange;

  const triggerReplayRef = useRef<(() => void) | null>(null);

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [activeDeck, setActiveDeck] = useState<0 | 1>(0);
  const [stageStep, setStageStep] = useState<number>(
    autostart ? 0 : initialIntroStep
  );
  const [loopCount, setLoopCount] = useState(0);

  useImperativeHandle(ref, () => ({
    toggleGreetingAudio: () => {
      triggerReplayRef.current?.();
    },
  }));

  useEffect(() => {
    const emitPhase = (nextPhase: VideoPhase) => {
      if (PHASE_ORDER[nextPhase] <= PHASE_ORDER[phaseRef.current]) {
        return;
      }
      phaseRef.current = nextPhase;
      onPhaseChangeRef.current(nextPhase);
    };

    if (autostart) {
      phaseRef.current = 'ready';
      onPhaseChangeRef.current('ready');
      return;
    }

    phaseRef.current = 'entering';
    onPhaseChangeRef.current('entering');

    // Safety fallback only if video playback is prevented completely
    const greetingFallbackTimer = window.setTimeout(() => {
      emitPhase('greeting');
    }, 3400);
    const readyFallbackTimer = window.setTimeout(() => {
      emitPhase('ready');
    }, 7000);

    return () => {
      window.clearTimeout(greetingFallbackTimer);
      window.clearTimeout(readyFallbackTimer);
    };
  }, [autostart]);

  useEffect(() => {
    const videoA = videoARef.current;
    const videoB = videoBRef.current;
    if (!videoA || !videoB) {
      return;
    }

    const decks: [HTMLVideoElement, HTMLVideoElement] = [videoA, videoB];
    let disposed = false;

    const reportAudioState = (isMuted: boolean, isBlocked: boolean) => {
      audioBlockedRef.current = isBlocked;
      onAudioStateChangeRef.current?.({ isMuted, isBlocked });
    };

    const emitPhase = (nextPhase: VideoPhase) => {
      if (PHASE_ORDER[nextPhase] <= PHASE_ORDER[phaseRef.current]) {
        return;
      }
      phaseRef.current = nextPhase;
      onPhaseChangeRef.current(nextPhase);
    };

    const assignDeckSrc = (video: HTMLVideoElement, src: string) => {
      if (video.dataset.playlistSrc === src) {
        return false;
      }
      video.dataset.playlistSrc = src;
      video.src = src;
      video.load();
      return true;
    };

    const configureInitialDecks = () => {
      const initialStep = autostart ? 0 : -INTRO_VIDEO_CLIPS.length;
      const firstSrc = resolveStageStepSrc(
        initialStep,
        INTRO_VIDEO_CLIPS,
        IDLE_VIDEO_PLAYLIST
      );
      const secondStep = resolveNextStageStep(
        initialStep,
        IDLE_VIDEO_PLAYLIST.length
      );
      const secondSrc = resolveStageStepSrc(
        secondStep,
        INTRO_VIDEO_CLIPS,
        IDLE_VIDEO_PLAYLIST
      );

      assignDeckSrc(videoA, firstSrc);
      assignDeckSrc(videoB, secondSrc);

      videoA.muted = true;
      videoB.muted = true;
      videoA.volume = 1;
      videoB.volume = 1;
      videoA.style.opacity = '1';
      videoA.style.zIndex = '1';
      videoB.style.opacity = '0';
      videoB.style.zIndex = '2';

      activeIndexRef.current = 0;
      stageStepRef.current = initialStep;
      forcedNextStepRef.current = null;
      crossfadingRef.current = false;
    };

    configureInitialDecks();

    const safePlay = (video: HTMLVideoElement, allowUnmutedFallback = false) => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (allowUnmutedFallback && !video.muted) {
            video.muted = true;
            reportAudioState(true, true);
            const mutedRetry = video.play();
            if (mutedRetry && typeof mutedRetry.catch === 'function') {
              mutedRetry.catch(() => {
                // Autoplay might be deferred until first user gesture
              });
            }
          }
        });
      }
    };

    const completeSwap = (fromIndex: 0 | 1, toIndex: 0 | 1) => {
      const outgoing = decks[fromIndex];
      const incoming = decks[toIndex];

      const nextActiveStep =
        forcedNextStepRef.current !== null
          ? forcedNextStepRef.current
          : resolveNextStageStep(
              stageStepRef.current,
              IDLE_VIDEO_PLAYLIST.length
            );
      forcedNextStepRef.current = null;

      const upcomingStandbyStep = resolveNextStageStep(
        nextActiveStep,
        IDLE_VIDEO_PLAYLIST.length
      );
      const upcomingStandbySrc = resolveStageStepSrc(
        upcomingStandbyStep,
        INTRO_VIDEO_CLIPS,
        IDLE_VIDEO_PLAYLIST
      );

      incoming.style.opacity = '1';
      outgoing.style.opacity = '0';
      outgoing.style.zIndex = '2';
      incoming.style.zIndex = '1';

      outgoing.muted = true;
      outgoing.pause();
      const srcChanged = assignDeckSrc(outgoing, upcomingStandbySrc);
      if (!srcChanged && outgoing.readyState >= 1) {
        outgoing.currentTime = 0;
      }

      activeIndexRef.current = toIndex;
      stageStepRef.current = nextActiveStep;
      crossfadingRef.current = false;
      setActiveDeck(toIndex);
      setStageStep(nextActiveStep);
      setLoopCount((c) => c + 1);

      if (nextActiveStep === -1) {
        emitPhase('greeting');
      } else if (nextActiveStep >= 0) {
        emitPhase('ready');
      }
    };

    const startCrossfade = (
      fromIndex: 0 | 1,
      toIndex: 0 | 1,
      explicitStep?: number
    ) => {
      const outgoing = decks[fromIndex];
      const incoming = decks[toIndex];
      const upcomingStep =
        explicitStep !== undefined
          ? explicitStep
          : resolveNextStageStep(
              stageStepRef.current,
              IDLE_VIDEO_PLAYLIST.length
            );

      if (explicitStep !== undefined) {
        forcedNextStepRef.current = explicitStep;
      }

      crossfadingRef.current = true;
      outgoing.style.zIndex = '1';
      outgoing.style.opacity = '1';
      incoming.style.zIndex = '2';
      incoming.style.opacity = '0';

      if (upcomingStep === -1) {
        const shouldMute = userMutedRef.current;
        incoming.muted = shouldMute;
        incoming.volume = 1;
        reportAudioState(shouldMute, false);
      } else {
        incoming.muted = true;
      }

      if (incoming.readyState >= 1 && Math.abs(incoming.currentTime) > 0.04) {
        incoming.currentTime = 0;
      }
      safePlay(incoming, upcomingStep === -1);
    };

    triggerReplayRef.current = () => {
      const activeIdx = activeIndexRef.current;
      const standbyIdx = getStandbyIndex(activeIdx);
      const active = decks[activeIdx];
      const standby = decks[standbyIdx];

      // If the greeting speech clip is currently active, toggle mute/unmute
      if (stageStepRef.current === -1 && !crossfadingRef.current) {
        const nextMuted = !(active.muted || userMutedRef.current);
        userMutedRef.current = nextMuted;
        active.muted = nextMuted;
        active.volume = 1;
        if (active.paused) {
          safePlay(active, false);
        }
        reportAudioState(nextMuted, false);
        return;
      }

      // If currently unmuted & user explicitly clicks mute while crossfading into -1
      if (
        crossfadingRef.current &&
        (forcedNextStepRef.current === -1 ||
          resolveNextStageStep(
            stageStepRef.current,
            IDLE_VIDEO_PLAYLIST.length
          ) === -1)
      ) {
        const nextMuted = !(standby.muted || userMutedRef.current);
        userMutedRef.current = nextMuted;
        standby.muted = nextMuted;
        standby.volume = 1;
        reportAudioState(nextMuted, false);
        return;
      }

      // Otherwise replay the greeting speech video once with sound immediately
      userMutedRef.current = false;
      assignDeckSrc(standby, CLIP_GREETING_SPEECH);
      if (standby.readyState >= 1) {
        standby.currentTime = 0;
      }
      startCrossfade(activeIdx, standbyIdx, -1);
    };

    const tick = () => {
      if (disposed) {
        return;
      }

      const activeIdx = activeIndexRef.current;
      const standbyIdx = getStandbyIndex(activeIdx);
      const active = decks[activeIdx];
      const standby = decks[standbyIdx];

      const duration = active.duration;
      const { effectiveFade, triggerTime } = computeLoopTiming(
        duration,
        DEFAULT_CROSSFADE_SECONDS
      );

      if (!crossfadingRef.current) {
        if (
          Number.isFinite(duration) &&
          duration > 0 &&
          active.currentTime >= triggerTime &&
          standby.readyState >= 2
        ) {
          startCrossfade(activeIdx, standbyIdx);
        }
      } else {
        const alpha = computeCrossfadeAlpha(standby.currentTime, effectiveFade);
        standby.style.opacity = alpha.toFixed(4);

        if (standby.currentTime >= effectiveFade || alpha >= 0.999) {
          completeSwap(activeIdx, standbyIdx);
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const handleDeckCanPlay = (index: 0 | 1) => {
      if (disposed) {
        return;
      }
      if (index === activeIndexRef.current && decks[index].paused) {
        safePlay(decks[index], stageStepRef.current === -1);
      }
    };

    const handleDeckPlaying = (index: 0 | 1) => {
      if (disposed) {
        return;
      }
      if (index === activeIndexRef.current) {
        setIsVideoReady(true);
      }
    };

    const handleDeckEnded = (index: 0 | 1) => {
      if (disposed || index !== activeIndexRef.current) {
        return;
      }
      const standbyIdx = getStandbyIndex(index);
      const standby = decks[standbyIdx];
      if (!crossfadingRef.current) {
        const upcomingStep = resolveNextStageStep(
          stageStepRef.current,
          IDLE_VIDEO_PLAYLIST.length
        );
        if (upcomingStep === -1) {
          const shouldMute = userMutedRef.current;
          standby.muted = shouldMute;
          standby.volume = 1;
          reportAudioState(shouldMute, false);
        } else {
          standby.muted = true;
        }
        if (standby.readyState >= 1) {
          standby.currentTime = 0;
        }
        safePlay(standby, upcomingStep === -1);
        completeSwap(index, standbyIdx);
      }
    };

    const handleVisibilityChange = () => {
      if (disposed || document.visibilityState !== 'visible') {
        return;
      }
      const activeIdx = activeIndexRef.current;
      const active = decks[activeIdx];
      if (active.ended) {
        handleDeckEnded(activeIdx);
      } else if (active.paused) {
        safePlay(active, stageStepRef.current === -1);
      }
    };

    const handleUserGestureUnlock = () => {
      const activeIdx = activeIndexRef.current;
      const active = decks[activeIdx];
      const standby = decks[getStandbyIndex(activeIdx)];

      if (!userMutedRef.current && audioBlockedRef.current) {
        if (stageStepRef.current === -1) {
          active.muted = false;
          active.volume = 1;
          reportAudioState(false, false);
        } else if (
          crossfadingRef.current &&
          (forcedNextStepRef.current === -1 ||
            resolveNextStageStep(
              stageStepRef.current,
              IDLE_VIDEO_PLAYLIST.length
            ) === -1)
        ) {
          standby.muted = false;
          standby.volume = 1;
          reportAudioState(false, false);
        }
      }

      if (active.paused) {
        safePlay(active, stageStepRef.current === -1);
      }
    };

    const onCanPlayA = () => handleDeckCanPlay(0);
    const onCanPlayB = () => handleDeckCanPlay(1);
    const onPlayingA = () => handleDeckPlaying(0);
    const onPlayingB = () => handleDeckPlaying(1);
    const onEndedA = () => handleDeckEnded(0);
    const onEndedB = () => handleDeckEnded(1);

    videoA.addEventListener('canplay', onCanPlayA);
    videoB.addEventListener('canplay', onCanPlayB);
    videoA.addEventListener('playing', onPlayingA);
    videoB.addEventListener('playing', onPlayingB);
    videoA.addEventListener('ended', onEndedA);
    videoB.addEventListener('ended', onEndedB);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pointerdown', handleUserGestureUnlock, { passive: true });
    window.addEventListener('keydown', handleUserGestureUnlock, { passive: true });

    safePlay(videoA);
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      triggerReplayRef.current = null;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      videoA.removeEventListener('canplay', onCanPlayA);
      videoB.removeEventListener('canplay', onCanPlayB);
      videoA.removeEventListener('playing', onPlayingA);
      videoB.removeEventListener('playing', onPlayingB);
      videoA.removeEventListener('ended', onEndedA);
      videoB.removeEventListener('ended', onEndedB);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointerdown', handleUserGestureUnlock);
      window.removeEventListener('keydown', handleUserGestureUnlock);
      videoA.pause();
      videoB.pause();
    };
  }, [autostart]);

  const activeSrc = resolveStageStepSrc(
    stageStep,
    INTRO_VIDEO_CLIPS,
    IDLE_VIDEO_PLAYLIST
  );

  return (
    <div
      data-testid="office-video-stage"
      data-video-ready={isVideoReady ? 'true' : 'false'}
      data-active-deck={activeDeck}
      data-playlist-step={stageStep}
      data-active-src={activeSrc}
      data-loop-count={loopCount}
      className="fixed inset-0 z-0 overflow-hidden bg-[#0A0F1A]"
    >
      <img
        src={OFFICE_PHOTO_SRC}
        alt={altText}
        referrerPolicy="no-referrer"
        draggable={false}
        className="h-full w-full object-cover object-[51%_30%] sm:object-[50%_36%]"
      />

      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          isVideoReady ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <video
          ref={videoARef}
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[51%_30%] sm:object-[50%_36%]"
        />
        <video
          ref={videoBRef}
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[51%_30%] sm:object-[50%_36%]"
        />
      </div>

      {/* Subtle architectural edge vignette & warm studio floor glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(115% 95% at 50% 42%, transparent 46%, rgba(10, 15, 26, 0.56) 100%), radial-gradient(52% 36% at 50% 94%, rgba(245, 158, 11, 0.14) 0%, rgba(56, 189, 248, 0.05) 46%, transparent 76%)',
        }}
      />

      {/* Top whisper-quiet vignette for ILIOS emblem & language switcher contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#0A0F1A]/75 via-[#0A0F1A]/25 to-transparent"
      />

      {/* Measured lower frosted-glass scrim keeping chat crisp below Ilia's face */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44%] bg-gradient-to-t from-[#0A0F1A]/94 via-[#0A0F1A]/56 to-transparent"
      />
    </div>
  );
});
