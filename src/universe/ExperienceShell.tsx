import { useEffect, useMemo, useRef, useState } from 'react';
import { getVideosByChapter } from '../data/media/videos';
import { ExperienceStory } from '../components/ExperienceStory';
import { useUniverse } from './UniverseContext';
import { UniverseStage } from './UniverseStage';

/**
 * Unified Persistent Experience Shell.
 *
 * Wraps the sticky 100svh 3D Canvas AND the 11-stage scroll storytelling track
 * inside ONE container so:
 * - The WebGL Canvas stays pinned and alive across EVERY scroll section.
 * - The renderer ONLY pauses when the entire shell leaves the viewport (e.g. footer)
 *   or the tab is hidden or Accessible 2D mode is enabled.
 * - A single shared HTMLVideoElement drives the 3D jumbotron ONLY when entering Stage 08.
 */
export function ExperienceShell() {
  const shellRef = useRef<HTMLDivElement>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [shellInView, setShellInView] = useState(true);

  const { chapter, station } = useUniverse();
  const videos = useMemo(() => getVideosByChapter(chapter), [chapter]);
  const activeVideo = station === 'cinema' ? (videos[activeVideoIdx] ?? null) : null;

  const attachVideoRef = (node: HTMLVideoElement | null) => {
    videoElRef.current = node;
    setVideoEl(node);
  };

  // Pause rendering ONLY when the ENTIRE 11-stage experience shell is off-screen
  useEffect(() => {
    const el = shellRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setShellInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={shellRef} className="experience-shell" data-chapter={chapter}>
      {/* Single shared silent video element — mounted ONLY inside Cinema stage to prevent aborted Range requests */}
      {activeVideo && (
        <video
          ref={attachVideoRef}
          className="universe-hidden-video"
          src={activeVideo.src}
          poster={activeVideo.poster}
          muted
          playsInline
          preload="metadata"
          crossOrigin="anonymous"
          aria-hidden="true"
        />
      )}

      {/* Sticky 100svh 3D Canvas Rail spanning the entire height of the storytelling track */}
      <div className="experience-canvas-rail">
        <UniverseStage
          shellInView={shellInView}
          videoEl={videoEl}
          activeVideoIdx={activeVideoIdx}
          onOpenGalleryLightbox={(idx) => setLightboxIndex(idx)}
        />
      </div>

      {/* Scroll-Driven 11-Stage Storytelling Overlay */}
      <ExperienceStory
        videoElRef={videoElRef}
        activeVideoIdx={activeVideoIdx}
        setActiveVideoIdx={setActiveVideoIdx}
        lightboxIndex={lightboxIndex}
        setLightboxIndex={setLightboxIndex}
      />
    </div>
  );
}
