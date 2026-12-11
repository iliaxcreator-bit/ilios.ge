export const DEFAULT_CROSSFADE_SECONDS = 0.9;
export const MIN_CROSSFADE_SECONDS = 0.2;

export interface LoopTiming {
  effectiveFade: number;
  triggerTime: number;
}

/**
 * Computes the crossfade window and trigger timestamp for a looping clip.
 * Clamps the fade duration to at most 25% of the video duration so short clips
 * still have a distinct solo playback phase.
 */
export function computeLoopTiming(
  duration: number,
  requestedFade = DEFAULT_CROSSFADE_SECONDS
): LoopTiming {
  if (!Number.isFinite(duration) || duration <= 0) {
    return {
      effectiveFade: 0,
      triggerTime: Number.POSITIVE_INFINITY,
    };
  }

  const maxAllowedFade = duration * 0.25;
  const effectiveFade = Math.min(
    Math.max(requestedFade, MIN_CROSSFADE_SECONDS),
    maxAllowedFade
  );
  const triggerTime = Math.max(0, duration - effectiveFade);

  return {
    effectiveFade,
    triggerTime,
  };
}

/**
 * Cosine S-curve easing (0 -> 1) for optically smooth crossfades without
 * harsh linear knee transitions.
 */
export function cosineEaseInOut(progress: number): number {
  const clamped = Math.min(1, Math.max(0, progress));
  return 0.5 - 0.5 * Math.cos(Math.PI * clamped);
}

/**
 * Computes the incoming deck's alpha [0..1] during crossfade based on the
 * incoming video's actual playback progress, ensuring zero frozen-frame fade
 * before decoding begins.
 */
export function computeCrossfadeAlpha(
  incomingCurrentTime: number,
  effectiveFade: number
): number {
  if (!Number.isFinite(effectiveFade) || effectiveFade <= 0) {
    return 1;
  }
  if (!Number.isFinite(incomingCurrentTime) || incomingCurrentTime <= 0) {
    return 0;
  }
  return cosineEaseInOut(incomingCurrentTime / effectiveFade);
}

export function getStandbyIndex(activeIndex: 0 | 1): 0 | 1 {
  return activeIndex === 0 ? 1 : 0;
}

export function resolveNextPlaylistStep(
  currentStep: number,
  playlistLength: number
): number {
  if (!Number.isInteger(playlistLength) || playlistLength <= 0) {
    return 0;
  }
  const normalized =
    ((Math.trunc(currentStep) % playlistLength) + playlistLength) %
    playlistLength;
  return (normalized + 1) % playlistLength;
}

export function resolvePlaylistSrc(
  playlist: readonly string[],
  step: number
): string {
  if (playlist.length === 0) {
    return '';
  }
  const normalized =
    ((Math.trunc(step) % playlist.length) + playlist.length) % playlist.length;
  return playlist[normalized];
}

/**
 * Negative stage steps represent one-time intro clips played in order before
 * entering the idle loop (e.g. -2 -> -1 -> 0, or -1 -> 0 for a single intro).
 * Once step -1 completes, the stage transitions to step 0 of the varied idle loop
 * and never returns to negative steps.
 */
export function resolveNextStageStep(
  currentStep: number,
  idlePlaylistLength: number
): number {
  if (!Number.isInteger(idlePlaylistLength) || idlePlaylistLength <= 0) {
    return 0;
  }
  const truncated = Math.trunc(currentStep);
  if (truncated < -1) {
    return truncated + 1;
  }
  if (truncated === -1) {
    return 0;
  }
  return resolveNextPlaylistStep(truncated, idlePlaylistLength);
}

export function resolveStageStepSrc(
  step: number,
  introSrc: string | readonly string[],
  idlePlaylist: readonly string[]
): string {
  const truncated = Math.trunc(step);
  if (truncated < 0) {
    if (typeof introSrc === 'string') {
      return introSrc;
    }
    if (introSrc.length === 0) {
      return resolvePlaylistSrc(idlePlaylist, 0);
    }
    const introIndex = Math.min(
      introSrc.length - 1,
      Math.max(0, introSrc.length + truncated)
    );
    return introSrc[introIndex];
  }
  return resolvePlaylistSrc(idlePlaylist, truncated);
}
