import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { VideoAsset } from '../data/media/videos';
import { CinematicVideoPlayer } from './CinematicVideoPlayer';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';
import { useMediaQuery } from '../lib/useMediaQuery';

gsap.registerPlugin(ScrollTrigger);

interface PinnedVideoStoryProps {
  video: VideoAsset;
  label: string;
  title: string;
  body: string[];
  note: string;
}

export function PinnedVideoStory({ video, label, title, body, note }: PinnedVideoStoryProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  // Keep the static layout aligned with the max-width: 900px CSS breakpoint.
  const isMobile = useMediaQuery('(max-width: 900px)');
  const isStatic = reducedMotion || isMobile;
  const titleId = `pinned-${video.id}`;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || isStatic) return;

    const context = gsap.context(() => {
      const media = root.querySelector('.pinned-media');
      const copy = root.querySelector('.pinned-copy-inner');

      gsap.fromTo(
        media,
        { scale: 0.78, y: 24 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
          },
        }
      );

      // Copy fades in once on enter (not scrubbed) so it remains fully opaque
      // at all scroll positions, satisfying contrast requirements.
      gsap.fromTo(
        copy,
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          ease: 'power2.out',
          duration: 0.8,
          scrollTrigger: {
            trigger: root,
            start: 'top 60%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, rootRef);

    return () => context.revert();
  }, [isStatic]);

  if (isStatic) {
    return (
      <section className="section" aria-labelledby={`${titleId}-static`}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">{label}</span>
            <div>
              <h2 className="section-title" id={`${titleId}-static`}>
                {title}
              </h2>
              <p className="section-note">{note}</p>
            </div>
          </div>
          <div className="section-body video-story-static">
            <CinematicVideoPlayer video={video} />
            <div className="video-story-copy">
              {body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p className="spotlight-note">
                {video.credit.author} · {video.credit.license}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pinned-story" ref={rootRef} aria-labelledby={titleId}>
      <div className="pinned-story-stage">
        <div className="container pinned-stage-content">
          <div className={`pinned-media pinned-media--${video.orientation}`}>
            <CinematicVideoPlayer video={video} />
          </div>
          <div className="pinned-copy pinned-copy--inline">
            <div className="pinned-copy-inner">
              <span className="eyebrow pinned-label">{label}</span>
              <h2 className="pinned-title" id={titleId}>
                {title}
              </h2>
              <div className="pinned-body">
                {body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <p className="pinned-note">{note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
