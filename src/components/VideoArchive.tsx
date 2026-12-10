import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { VideoSource, getVideosByClub } from '@/src/data/messi';
import { VideoPlayer } from './VideoPlayer';
import { Play, X, ChevronLeft, ChevronRight, Images } from 'lucide-react';

interface VideoArchiveProps {
  clubId: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  className?: string;
}

const formatDuration = (seconds?: number) => {
  if (!seconds || !Number.isFinite(seconds)) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * A still image presented as a moving frame. Used for chapters where no
 * licensed footage of that specific club exists — it is always labelled as a
 * photo reel so it is never mistaken for match footage.
 */
const ReelFrame: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className = '',
}) => (
  <img
    src={src}
    alt={alt}
    loading="lazy"
    decoding="async"
    className={`absolute inset-0 w-full h-full object-cover animate-reel-zoom ${className}`}
  />
);

export const VideoArchive: React.FC<VideoArchiveProps> = ({ clubId, className = '' }) => {
  const videos = useMemo(() => getVideosByClub(clubId), [clubId]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const selectedVideo: VideoSource | null =
    selectedIndex !== null && videos[selectedIndex] ? videos[selectedIndex] : null;

  const openVideo = useCallback(
    (index: number) => {
      previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
      setSelectedIndex(index);
      setIsModalOpen(true);
    },
    []
  );

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedIndex(null);
    previouslyFocusedRef.current?.focus?.();
  }, []);

  const navigateVideo = useCallback(
    (direction: number) => {
      setSelectedIndex((prev) => {
        if (prev === null) return prev;
        return Math.max(0, Math.min(videos.length - 1, prev + direction));
      });
    },
    [videos.length]
  );

  // Modal keyboard navigation.
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          navigateVideo(-1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          navigateVideo(1);
          break;
        case 'Escape':
          e.preventDefault();
          closeModal();
          break;
        default:
          break;
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, navigateVideo, closeModal]);

  // Lock the page behind the modal and restore it on close.
  useEffect(() => {
    if (!isModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [isModalOpen]);

  // Horizontal wheel scrolling. Registered manually so preventDefault works
  // (React's synthetic onWheel is passive, which logs a browser warning).
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      track.scrollLeft += e.deltaX * 1.5;
    };
    track.addEventListener('wheel', onWheel, { passive: false });
    return () => track.removeEventListener('wheel', onWheel);
  }, []);

  // Drag to scroll on desktop.
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, scrollLeft: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, scrollLeft: track.scrollLeft };
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const track = trackRef.current;
    const handleMove = (e: MouseEvent) => {
      if (!track) return;
      const dx = e.clientX - dragStartRef.current.x;
      track.scrollLeft = dragStartRef.current.scrollLeft - dx;
    };
    const handleUp = () => setIsDragging(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDragging]);

  if (videos.length === 0) {
    return (
      <section className={`relative w-full py-24 sm:py-32 ${className}`} aria-label="Video Archive">
        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          <p className="text-slate-500">No footage available for this chapter yet.</p>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Video Archive Gallery */}
      <section className={`relative w-full bg-white py-12 sm:py-28 ${className}`} aria-label="Video Archive">
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute inset-0 bg-grain opacity-[0.04]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="mb-10 sm:mb-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md mb-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
              <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-700">Video Archive</span>
            </div>
            <h2 className="font-display font-black text-4xl sm:text-6xl md:text-7xl text-slate-900 tracking-tight leading-[0.95] mb-6">
              <span className="block overflow-hidden">
                <span className="inline-block animate-title-slide-up">Cinematic</span>
              </span>
              <span className="block overflow-hidden mt-2">
                <span className="inline-block animate-title-slide-up animate-title-slide-up-delay bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 bg-clip-text text-transparent bg-[length:200%_100%] animate-title-shimmer">
                  Archives
                </span>
              </span>
            </h2>
            <p className="max-w-xl mx-auto text-slate-500 text-sm sm:text-base leading-relaxed">
              Match footage and photo reels from the {clubId === 'inter-miami' ? 'Inter Miami' : clubId} chapter.
            </p>
          </div>

          {/* Horizontal Scrolling Cards */}
          <div
            ref={trackRef}
            className={`flex gap-5 sm:gap-6 pb-8 overflow-x-auto scrollbar-hide scroll-smooth -mx-6 px-6 ${
              isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab'
            }`}
            onMouseDown={handleMouseDown}
            style={{ scrollSnapType: isDragging ? 'none' : 'x proximity' }}
            role="list"
            aria-label="Video archive"
          >
            {videos.map((video, index) => (
              <article
                key={video.id}
                className="group relative flex-shrink-0 w-[78vw] max-w-[340px] sm:w-[400px] md:w-[440px] lg:w-[480px] scroll-snap-start snap-center"
                role="listitem"
              >
                <button
                  type="button"
                  onClick={() => openVideo(index)}
                  aria-label={`Open ${video.title}`}
                  className="relative block w-full aspect-video rounded-2xl overflow-hidden bg-slate-900 text-left cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {video.kind === 'reel' ? (
                    <ReelFrame src={video.poster} alt={video.title} />
                  ) : (
                    <img
                      src={video.poster}
                      alt={video.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                  {/* Play affordance — always visible on touch, on hover elsewhere */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                    <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center transition-all duration-300 group-hover:bg-white/30 group-hover:scale-110">
                      {video.kind === 'reel' ? (
                        <Images className="w-7 h-7 text-white" />
                      ) : (
                        <Play className="w-7 h-7 text-white fill-white ml-1" />
                      )}
                    </span>
                  </div>

                  {/* Video Info Overlay */}
                  <div className="absolute bottom-0 inset-x-0 p-5 text-left">
                    <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-amber-300 mb-1 block">
                      {video.year}
                      {video.kind === 'reel' ? ' · Photo Reel' : ''}
                    </span>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-tight mb-1">
                      {video.title}
                    </h3>
                    <p className="text-white/70 text-sm leading-snug line-clamp-2">{video.description}</p>
                  </div>

                  {/* Real duration, measured from the file */}
                  {video.kind === 'video' && video.duration ? (
                    <span className="absolute top-4 right-4 px-2 py-1 rounded bg-black/70 text-[10px] font-bold text-white/90 tabular-nums">
                      {formatDuration(video.duration)}
                    </span>
                  ) : null}
                </button>

                <div className="mt-4 flex items-center gap-3">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-900 via-slate-400 to-transparent" />
                  <span className="text-[10px] tracking-[0.4em] uppercase font-bold text-slate-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="mt-2 text-slate-900 text-xs sm:text-sm font-medium tracking-wide">
                  {video.title}
                </div>
              </article>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 mt-4 text-slate-400">
            <ChevronLeft className="w-5 h-5 opacity-50" />
            <span className="text-[10px] tracking-[0.3em] uppercase font-bold">Scroll to explore</span>
            <ChevronRight className="w-5 h-5 opacity-50" />
          </div>
        </div>
      </section>

      {/* Fullscreen Modal */}
      {isModalOpen && selectedVideo && (
        <div
          className="fixed inset-0 z-[100] bg-black overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedVideo.title} — Archive viewer`}
        >
          <button
            type="button"
            onClick={closeModal}
            className="absolute top-5 right-5 sm:top-6 sm:right-6 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
            aria-label="Close viewer"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          <button
            type="button"
            onClick={() => navigateVideo(-1)}
            disabled={selectedIndex === 0}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-10 disabled:cursor-not-allowed"
            aria-label="Previous item"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>

          <button
            type="button"
            onClick={() => navigateVideo(1)}
            disabled={selectedIndex !== null && selectedIndex >= videos.length - 1}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-10 disabled:cursor-not-allowed"
            aria-label="Next item"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>

          <div className="relative w-full h-full flex items-center justify-center px-2 sm:px-16 pb-44 sm:pb-40">
            {/*
              The stage is sized to the clip's native orientation. A vertical
              clip used to be forced into a 16:9 box, which cropped the
              footage and pushed the player controls straight over the title.
            */}
            <div
              className={
                selectedVideo.orientation === 'portrait'
                  ? 'relative mx-auto h-full max-h-[calc(100dvh-250px)] sm:max-h-[calc(100dvh-190px)] aspect-[9/16] w-auto max-w-full rounded-[24px] overflow-hidden bg-slate-900 shadow-[0_60px_140px_-40px_rgba(0,0,0,0.8)]'
                  : 'relative w-full max-w-[1400px] aspect-video rounded-[24px] overflow-hidden bg-slate-900 shadow-[0_60px_140px_-40px_rgba(0,0,0,0.8)]'
              }
            >
              {selectedVideo.kind === 'reel' ? (
                <>
                  <ReelFrame src={selectedVideo.src} alt={selectedVideo.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] tracking-[0.2em] uppercase font-bold text-amber-300">
                    Photo Reel
                  </span>
                </>
              ) : (
                <VideoPlayer
                  key={selectedVideo.id}
                  src={selectedVideo.src}
                  poster={selectedVideo.poster}
                  title={selectedVideo.title}
                  className="w-full h-full"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              )}
            </div>
          </div>

          {/* Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 px-6 sm:px-12 pb-24 sm:pb-10 pointer-events-none z-10">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-end justify-between gap-4 mb-2">
                <div>
                  <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-amber-300 mb-1 block">
                    {selectedVideo.year}
                    {selectedVideo.kind === 'reel' ? ' · Photo Reel' : ''}
                  </span>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight">
                    {selectedVideo.title}
                  </h3>
                </div>
                <span className="hidden sm:inline text-[10px] tracking-[0.3em] uppercase font-bold text-white/70 tabular-nums">
                  {(selectedIndex ?? 0) + 1} / {videos.length}
                </span>
              </div>
              <p className="text-white/70 text-sm sm:text-lg leading-relaxed max-w-2xl">
                {selectedVideo.description}
              </p>
            </div>
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex items-center gap-4 text-white/60 text-sm pointer-events-none z-10">
            <kbd className="px-3 py-1.5 rounded bg-white/10 border border-white/20">←</kbd>
            <span>Previous</span>
            <kbd className="px-3 py-1.5 rounded bg-white/10 border border-white/20">→</kbd>
            <span>Next</span>
            <kbd className="px-3 py-1.5 rounded bg-white/10 border border-white/20">Esc</kbd>
            <span>Close</span>
          </div>
        </div>
      )}
    </>
  );
};

export default VideoArchive;
