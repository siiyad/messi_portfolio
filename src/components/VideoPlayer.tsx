import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Loader2, AlertTriangle } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  className?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  playsInline?: boolean;
  preload?: 'auto' | 'metadata' | 'none';
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onError?: (error: React.SyntheticEvent<HTMLVideoElement>) => void;
  onLoadedData?: () => void;
  'aria-label'?: string;
}

/**
 * A real, functional video player.
 *
 * Fixes made over the first pass:
 *  - The mute button actually unmutes. Previously `muted` was passed straight
 *    to the DOM element as a prop, so React re-applied the original value on
 *    the next render and silently re-muted the video. The element's muted
 *    state is now owned by this component and written imperatively.
 *  - Keyboard shortcuts are scoped to the player that is focused or hovered.
 *    Before, every mounted player listened on `document`, so the arrow keys
 *    and Space moved several hidden videos at once.
 *  - Fullscreen is requested on the wrapper, not on the bare `<video>`, so the
 *    controls stay reachable in fullscreen.
 *  - The video pauses when it scrolls out of view and resumes when it comes
 *    back, which keeps long clips from decoding in the background.
 *  - The poster is the video's own `poster` attribute. The extra `<img>`
 *    overlay that used to sit on top of the element swallowed pointer events
 *    and hid the paused frame.
 *  - Seeking supports pointer dragging, not just a single click.
 */
export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(
  (
    {
      src,
      poster,
      title,
      className = '',
      autoPlay = false,
      muted = true,
      loop = true,
      playsInline = true,
      preload = 'metadata',
      onPlay,
      onPause,
      onEnded,
      onError,
      onLoadedData,
      'aria-label': ariaLabel,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const progressBarRef = useRef<HTMLDivElement>(null);
    const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isHoveredRef = useRef(false);
    const isScrubbingRef = useRef(false);

    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(muted);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(false);
    const [isInView, setIsInView] = useState(false);
    const [isTouch, setIsTouch] = useState(false);
    const [hasAudio, setHasAudio] = useState(true);

    /**
     * Touch devices have no hover, so a control bar that only appears on
     * mouse-enter was unreachable on phones and tablets. On those devices the
     * controls stay on screen permanently.
     */
    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const query = window.matchMedia('(hover: none), (pointer: coarse)');
      const update = () => setIsTouch(query.matches);
      update();
      if (typeof query.addEventListener === 'function') {
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
      }
      query.addListener(update);
      return () => query.removeListener(update);
    }, []);

    // Expose the raw element to parents that need direct control.
    useImperativeHandle(ref, () => videoRef.current as HTMLVideoElement, []);

    // Keep the DOM element's muted state in sync with React state.
    useEffect(() => {
      const video = videoRef.current;
      if (video) video.muted = isMuted;
    }, [isMuted]);

    // Pause / resume when the player leaves the viewport.
    useEffect(() => {
      const container = containerRef.current;
      const video = videoRef.current;
      if (!container || !video) return;

      if (typeof IntersectionObserver === 'undefined') {
        setIsInView(true);
        return;
      }

      const io = new IntersectionObserver(
        ([entry]) => {
          setIsInView(entry.isIntersecting);
          if (entry.isIntersecting) {
            if (autoPlay) video.play().catch(() => {});
          } else {
            video.pause();
          }
        },
        { threshold: 0.25 }
      );
      io.observe(container);
      return () => io.disconnect();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoPlay]);

    const formatTime = useCallback((seconds: number) => {
      if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }, []);

    /**
     * Read the duration defensively.
     *
     * Some browsers fire `loadedmetadata` before React has attached its
     * listener to the media element, which left the total time stuck at
     * `0:00` even though the video played normally. Listening on the element
     * directly (and reading `video.duration` straight away) guarantees the
     * real length is always shown.
     */
    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const readDuration = () => {
        if (Number.isFinite(video.duration) && video.duration > 0) {
          setDuration((prev) => (prev > 0 ? prev : video.duration));
        }
      };

      const events = [
        'loadedmetadata',
        'durationchange',
        'canplay',
        'canplaythrough',
        'loadeddata',
        'progress',
      ] as const;
      events.forEach((name) => video.addEventListener(name, readDuration));
      readDuration();

      return () => {
        events.forEach((name) => video.removeEventListener(name, readDuration));
      };
    }, [src]);

    const handlePlay = useCallback(() => {
      setIsPlaying(true);
      onPlay?.();
    }, [onPlay]);

    const handlePause = useCallback(() => {
      setIsPlaying(false);
      onPause?.();
    }, [onPause]);

    const handleEnded = useCallback(() => {
      setIsPlaying(false);
      onEnded?.();
    }, [onEnded]);

    const handleTimeUpdate = useCallback(() => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      // Keep the total in sync even if the metadata event was missed.
      setDuration((prev) => (prev > 0 ? prev : video.duration));
      if (isScrubbingRef.current) return;
      setProgress((video.currentTime / video.duration) * 100);
      setCurrentTime(video.currentTime);
    }, []);

    const handleLoadedMetadata = useCallback(() => {
      const video = videoRef.current;
      if (video && Number.isFinite(video.duration)) setDuration(video.duration);
      setIsLoading(false);
    }, []);

    const handleLoadedData = useCallback(() => {
      setIsLoading(false);
      onLoadedData?.();
    }, [onLoadedData]);

    const handleCanPlay = useCallback(() => setIsLoading(false), []);

    /**
     * Detect whether the clip actually carries an audio track.
     *
     * Every clip in this project is silent — the source footage's audio was
     * removed when the files were re-encoded for licensing reasons. A mute
     * button on a silent file is a decorative control that does nothing, so
     * it is hidden once the browser confirms there is no audio to mute.
     */
    const detectAudio = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;

      // Safari exposes the standard track list.
      const tracks = (video as HTMLVideoElement & { audioTracks?: { length: number } }).audioTracks;
      if (tracks && typeof tracks.length === 'number') {
        setHasAudio(tracks.length > 0);
        return;
      }

      // Firefox.
      const moz = (video as HTMLVideoElement & { mozHasAudio?: boolean }).mozHasAudio;
      if (typeof moz === 'boolean') {
        setHasAudio(moz);
        return;
      }

      // Chromium: the decoded byte counters only become meaningful once the
      // media pipeline has started, so compare them once video has decoded.
      const audioBytes = (video as HTMLVideoElement & { webkitAudioDecodedByteCount?: number })
        .webkitAudioDecodedByteCount;
      const videoBytes = (video as HTMLVideoElement & { webkitVideoDecodedByteCount?: number })
        .webkitVideoDecodedByteCount;
      if (typeof audioBytes === 'number' && typeof videoBytes === 'number' && videoBytes > 0) {
        setHasAudio(audioBytes > 0);
      }
    }, []);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      const events = ['loadedmetadata', 'loadeddata', 'canplay', 'playing', 'progress'] as const;
      events.forEach((name) => video.addEventListener(name, detectAudio));
      detectAudio();
      return () => {
        events.forEach((name) => video.removeEventListener(name, detectAudio));
      };
    }, [src, detectAudio]);

    const handleError = useCallback(
      (e: React.SyntheticEvent<HTMLVideoElement>) => {
        setHasError(true);
        setIsLoading(false);
        setIsPlaying(false);
        onError?.(e);
      },
      [onError]
    );

    const togglePlay = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }, []);

    const toggleMute = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;
      const next = !video.muted;
      video.muted = next;
      setIsMuted(next);
    }, []);

    const seekToRatio = useCallback((ratio: number) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      const clamped = Math.min(Math.max(ratio, 0), 1);
      video.currentTime = clamped * video.duration;
      setProgress(clamped * 100);
      setCurrentTime(video.currentTime);
    }, []);

    const handlePointerDown = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        const bar = progressBarRef.current;
        if (!bar) return;
        e.preventDefault();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* pointer capture is best-effort */
        }
        isScrubbingRef.current = true;
        const rect = bar.getBoundingClientRect();
        seekToRatio((e.clientX - rect.left) / rect.width);
      },
      [seekToRatio]
    );

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isScrubbingRef.current) return;
        const bar = progressBarRef.current;
        if (!bar) return;
        const rect = bar.getBoundingClientRect();
        seekToRatio((e.clientX - rect.left) / rect.width);
      },
      [seekToRatio]
    );

    const endScrub = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
      if (!isScrubbingRef.current) return;
      isScrubbingRef.current = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }, []);

    const toggleFullscreen = useCallback(() => {
      const container = containerRef.current;
      if (!container) return;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        const request = container.requestFullscreen?.bind(container);
        request?.().catch(() => {});
      }
    }, []);

    useEffect(() => {
      const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
      document.addEventListener('fullscreenchange', handleFullscreenChange);
      return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    const revealControls = useCallback(() => {
      setShowControls(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    }, []);

    const scheduleHide = useCallback(() => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => setShowControls(false), 2600);
    }, []);

    /**
     * The bar is visible when the user asked for it, while the clip is
     * loading, whenever playback is paused (the user needs the controls to
     * resume), and always on touch devices.
     */
    const controlsVisible = showControls || isLoading || !isPlaying || isTouch;

    const handleMouseEnter = useCallback(() => {
      isHoveredRef.current = true;
      revealControls();
    }, [revealControls]);

    const handleMouseLeave = useCallback(() => {
      isHoveredRef.current = false;
      scheduleHide();
    }, [scheduleHide]);

    useEffect(() => () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    }, []);

    // Keyboard shortcuts — only for the player the user is interacting with.
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        const container = containerRef.current;
        const video = videoRef.current;
        if (!container || !video) return;

        const isFocusedInside = container.contains(document.activeElement);
        if (!isFocusedInside && !isHoveredRef.current) return;

        const target = e.target as HTMLElement | null;
        // Never hijack typing inside form fields.
        if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;

        switch (e.key) {
          case ' ':
          case 'k':
            e.preventDefault();
            togglePlay();
            break;
          case 'm':
            e.preventDefault();
            toggleMute();
            break;
          case 'ArrowLeft':
            e.preventDefault();
            video.currentTime = Math.max(0, video.currentTime - 10);
            break;
          case 'ArrowRight':
            e.preventDefault();
            if (Number.isFinite(video.duration)) {
              video.currentTime = Math.min(video.duration, video.currentTime + 10);
            }
            break;
          case 'f':
            e.preventDefault();
            toggleFullscreen();
            break;
          case '0':
            e.preventDefault();
            video.currentTime = 0;
            break;
          default:
            break;
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [togglePlay, toggleMute, toggleFullscreen]);

    return (
      <div
        ref={containerRef}
        className={`group/player relative w-full h-full overflow-hidden bg-black ${className}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={revealControls}
        onFocus={revealControls}
        onBlur={scheduleHide}
        tabIndex={0}
        role="region"
        aria-label={ariaLabel || title || 'Video player'}
      >
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          title={title}
          autoPlay={autoPlay && muted}
          loop={loop}
          playsInline={playsInline}
          preload={preload}
          onPlay={handlePlay}
          onPause={handlePause}
          onEnded={handleEnded}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onLoadedData={handleLoadedData}
          onCanPlay={handleCanPlay}
          onWaiting={() => setIsLoading(true)}
          onPlaying={() => setIsLoading(false)}
          onError={handleError}
          className="absolute inset-0 w-full h-full object-cover"
          aria-label={ariaLabel || title || 'Video'}
        />

        {/* Loading overlay */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10 pointer-events-none">
            <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
          </div>
        )}

        {/* Error overlay with poster fallback */}
        {hasError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70 text-white p-4 text-center">
            {poster && (
              <img
                src={poster}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-25"
              />
            )}
            <div className="relative">
              <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <p className="font-bold text-lg mb-1">Unable to play this clip</p>
              <p className="text-sm opacity-75">The media could not be loaded.</p>
            </div>
          </div>
        )}

        {/* Click-to-toggle overlay (never covers the controls) */}
        {!hasError && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="absolute inset-0 z-[5] cursor-pointer focus:outline-none"
          />
        )}

        {/* Gradient overlay for controls visibility */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-300 pointer-events-none ${
            controlsVisible ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Controls Overlay */}
        <div
          className={`absolute bottom-0 inset-x-0 p-4 sm:p-6 z-20 transition-all duration-300 ${
            controlsVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          {/* Progress Bar */}
          <div
            ref={progressBarRef}
            className="relative h-1.5 bg-white/25 rounded-full cursor-pointer mb-4 group/progress touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endScrub}
            onPointerCancel={endScrub}
            role="slider"
            aria-label="Video progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            tabIndex={0}
            onKeyDown={(e) => {
              const video = videoRef.current;
              if (!video) return;
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                video.currentTime = Math.max(0, video.currentTime - 10);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                if (Number.isFinite(video.duration)) {
                  video.currentTime = Math.min(video.duration, video.currentTime + 10);
                }
              }
            }}
          >
            <div
              className="h-full bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.6)] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.9)] opacity-0 group-hover/progress:opacity-100 transition-opacity pointer-events-none"
              style={{ left: `${progress}%` }}
            />
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 hover:bg-white/25 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 text-white" />
                ) : (
                  <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                )}
              </button>

              {hasAudio && (
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  aria-pressed={!isMuted}
                  className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 hover:bg-white/25 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 text-white" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-white" />
                  )}
                </button>
              )}

              <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-white/80 tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden md:inline text-[10px] tracking-[0.25em] uppercase font-bold text-white/60">
                {isInView ? '' : 'Paused offscreen'}
              </span>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 hover:bg-white/25 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4 text-white" />
                ) : (
                  <Maximize2 className="w-4 h-4 text-white" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

VideoPlayer.displayName = 'VideoPlayer';

export default VideoPlayer;
