import React, { useState, useRef, useEffect, useCallback } from 'react';
import { VideoSource, getVideosByClub } from '@/src/data/messi';
import { VideoPlayer } from './VideoPlayer';
import { Play, X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';

interface VideoArchiveProps {
  clubId: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  className?: string;
}

export const VideoArchive: React.FC<VideoArchiveProps> = ({
  clubId,
  className = '',
}) => {
  const videos = getVideosByClub(clubId);
  const [selectedVideo, setSelectedVideo] = useState<VideoSource | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, scrollLeft: 0 });

  const videosList = videos;

  // Handle horizontal scroll with mouse wheel
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        if (trackRef.current) {
          trackRef.current.scrollLeft += e.deltaX * 1.5;
        }
      }
    },
    []
  );

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFullscreen || !selectedVideo) return;
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          setCurrentIndex((prev) => Math.max(0, prev - 1));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setCurrentIndex((prev) => Math.min(videosList.length - 1, prev + 1));
          break;
        case 'Escape':
          e.preventDefault();
          setIsFullscreen(false);
          setSelectedVideo(null);
          break;
        case ' ':
          // Space handled by VideoPlayer
          break;
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, selectedVideo]);

  // Update selected video when index changes
  useEffect(() => {
    if (isFullscreen && videosList.length > 0) {
      setCurrentIndex(Math.max(0, Math.min(currentIndex, videosList.length - 1)));
    }
  }, [currentIndex, isFullscreen]);

  // Handle drag scroll
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!trackRef.current) return;
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX,
        scrollLeft: trackRef.current.scrollLeft,
      };
      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';
    },
    []
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !trackRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      trackRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  // Auto-hide controls in fullscreen
  useEffect(() => {
    if (isFullscreen) {
      const timeout = setTimeout(() => setShowControls(false), 3000);
      return () => clearTimeout(timeout);
    }
  }, [isFullscreen]);

  const openVideo = useCallback((index: number) => {
    setCurrentIndex(index);
    setSelectedVideo(videosList[index]);
    setIsFullscreen(true);
    setShowControls(true);
  }, []);

  const closeFullscreen = useCallback(() => {
    setIsFullscreen(false);
    setSelectedVideo(null);
  }, []);

  const navigateVideo = (direction: number) => {
    setCurrentIndex((prev) => Math.max(0, Math.min(videosList.length - 1, prev + direction)));
  };

  if (videos.length === 0) {
    return (
      <section
        className={`relative w-full py-24 sm:py-32 ${className}`}
        aria-label="Video Archive"
      >
        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          <p className="text-slate-500">No videos available for this chapter yet.</p>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Video Archive Gallery */}
      <section
        className={`relative w-full bg-white py-12 sm:py-32 ${className}`}
        aria-label="Video Archive"
      >
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[90vw] h-[90vw] max-w-[1400px] max-h-[1400px] rounded-full blur-[120px] bg-gradient-to-br from-transparent via-transparent to-transparent" />
          <div className="absolute inset-0 bg-grain opacity-[0.04]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="relative z-10 max-w-6xl mx-auto px-6 mb-10 sm:mb-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md mb-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
              <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-700">Video Archive</span>
            </div>
            <h2 className="font-display font-black text-5xl sm:text-7xl md:text-8xl text-slate-900 tracking-tight leading-[0.9] mb-8">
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
              Relive the defining moments. Curated footage from every chapter.
            </p>
          </div>

          {/* Horizontal Scrolling Video Cards */}
          <div
            ref={trackRef}
            className="flex gap-6 pb-8 overflow-x-auto scrollbar-hide scroll-smooth -mx-6 px-6"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            style={{ scrollSnapType: 'x mandatory' }}
            role="list"
            aria-label="Video archive"
          >
            {videos.map((video, index) => (
              <article
                key={video.id}
                className="group relative flex-shrink-0 w-[380px] sm:w-[420px] md:w-[460px] lg:w-[500px] scroll-snap-start snap-center"
                role="listitem"
              >
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)]" onClick={() => openVideo(index)}>
                  {/* Video Thumbnail */}
                  <img
                    src={video.poster}
                    alt={video.title}
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />

                  {/* Dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openVideo(index);
                      }}
                      className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center transition-all duration-300 hover:bg-white/30 hover:scale-110"
                      aria-label={`Play ${video.title}`}
                    >
                      <svg className="w-8 h-8 text-white fill-white ml-1" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </button>
                  </div>

                  {/* Video Info Overlay */}
                  <div className="absolute bottom-0 inset-x-0 p-5 text-left">
                    <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-amber-300 mb-1 block">
                      {video.year}
                    </span>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-tight mb-1">
                      {video.title}
                    </h3>
                    <p className="text-white/70 text-sm leading-snug line-clamp-2">
                      {video.description}
                    </p>
                  </div>

                  {/* Duration placeholder - would need actual duration from video metadata */}
                  <div className="absolute top-4 right-4 px-2 py-1 rounded bg-black/70 text-[10px] font-bold text-white/90">
                    ▶
                  </div>
                </div>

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

          {/* Scroll indicator */}
          <div className="flex items-center justify-center gap-2 mt-4 text-slate-400">
            <ChevronLeft className="w-5 h-5 opacity-50" />
            <span className="text-[10px] tracking-[0.3em] uppercase font-bold">Scroll to explore</span>
            <ChevronRight className="w-5 h-5 opacity-50" />
          </div>
        </div>
      </section>

      {/* Fullscreen Video Modal */}
      {isFullscreen && selectedVideo && (
        <div
          className="fixed inset-0 z-[100] bg-black overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedVideo.title} - Fullscreen`}
        >
          {/* Close button */}
          <button
            onClick={closeFullscreen}
            className="absolute top-6 right-6 z-10 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
            aria-label="Close fullscreen"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          {/* Navigation arrows */}
          <button
            onClick={() => navigateVideo(-1)}
            disabled={currentIndex === 0}
            className="absolute left-6 top-1/2 -translate-y-1/2 z-10 w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 opacity-50 disabled:opacity-10 disabled:cursor-not-allowed"
            aria-label="Previous video"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>

          <button
            onClick={() => navigateVideo(1)}
            disabled={currentIndex >= videosList.length - 1}
            className="absolute right-6 top-1/2 -translate-y-1/2 z-10 w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 opacity-50 disabled:opacity-10 disabled:cursor-not-allowed"
            aria-label="Next video"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>

          {/* Video Player */}
          <div className="relative w-full h-full flex items-center justify-center">
            <VideoPlayer
              src={selectedVideo.src}
              poster={selectedVideo.poster}
              title={selectedVideo.title}
              className="w-[90vw] max-w-[1400px] aspect-video rounded-[24px] overflow-hidden"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            />
          </div>

          {/* Video Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 pointer-events-none">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-amber-300 mb-1 block">
                    {selectedVideo.year}
                  </span>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight">
                    {selectedVideo.title}
                  </h3>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hidden sm:inline text-[10px] tracking-[0.3em] uppercase font-bold text-white/70">
                    {currentIndex + 1} / {videosList.length}
                  </span>
                </div>
              </div>
              <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-2xl">
                {selectedVideo.description}
              </p>
            </div>
          </div>

          {/* Navigation hint */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 text-white/60 text-sm pointer-events-none">
            <kbd className="px-3 py-1.5 rounded bg-white/10 border border-white/20">←</kbd>
            <span>Previous</span>
            <kbd className="px-3 py-1.5 rounded bg-white/10 border border-white/20">Space</kbd>
            <span>Play/Pause</span>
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