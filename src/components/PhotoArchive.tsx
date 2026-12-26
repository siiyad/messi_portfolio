import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter } from '../data/chapters';
import type { ImageAsset } from '../data/media/images';
import { ImageLightbox } from './ImageLightbox';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface PhotoArchiveProps {
  chapter: Chapter;
  images: ImageAsset[];
}

/**
 * The archive is a fixed mosaic, so every photograph is cropped to its tile.
 * These focal points keep the subject — usually a face, a trophy or the crest —
 * inside the crop instead of beheading portraits in landscape tiles.
 */
const ARCHIVE_FOCAL: Record<string, string> = {
  'arg-portrait': 'center 8%',
  'arg-ballon': 'center 26%',
  'arg-gala': 'center 8%',
  'psg-portrait': 'center 6%',
  'psg-full': 'center 4%',
  'psg-trio': 'center 10%',
  'psg-marseille': 'center 13%',
  'mia-stand': 'center 6%',
  'mia-ball': 'center 6%',
  'mia-wave': 'center 8%',
  'mia-crest': 'center 45%',
};

export function PhotoArchive({ chapter, images }: PhotoArchiveProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.photo-archive-head > *', {
        y: 22,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top 74%', once: true },
      });
      gsap.from('.photo-archive-tile', {
        y: 24,
        autoAlpha: 0,
        duration: 0.72,
        ease: 'power3.out',
        stagger: 0.06,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: root, start: 'top 82%', once: true },
      });
      gsap.to('.photo-archive-tile img', {
        yPercent: -3,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, root);

    return () => context.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={rootRef}
      className={`photo-archive photo-archive--${chapter.id}`}
      aria-labelledby={`archive-${chapter.id}`}
    >
      <div className="container photo-archive-inner">
        <header className="photo-archive-head">
          <p className="photo-archive-kicker">{chapter.gallery.label}</p>
          <h2 className="photo-archive-title" id={`archive-${chapter.id}`}>
            {chapter.gallery.title}
          </h2>
          <p className="photo-archive-note">{chapter.gallery.intro}</p>
          <span className="photo-archive-count" aria-hidden="true">
            {String(images.length).padStart(2, '0')} frames
          </span>
        </header>

        <div className="photo-archive-grid">
          {images.map((image, index) => (
            <figure
              className={`photo-archive-tile photo-archive-tile--${index + 1}`}
              key={image.id}
            >
              <button
                type="button"
                className="photo-archive-button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Open photograph: ${image.caption}`}
              >
                <img
                  src={image.src}
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                  style={ARCHIVE_FOCAL[image.id] ? { objectPosition: ARCHIVE_FOCAL[image.id] } : undefined}
                />
              </button>
              <figcaption className="photo-archive-caption">
                <span>{image.caption}</span>
                <span>{image.credit.author}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <ImageLightbox
        images={images}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onNavigate={setActiveIndex}
      />
    </section>
  );
}
