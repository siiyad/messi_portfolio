import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ImageAsset } from '../data/media/images';
import { ImageLightbox } from './ImageLightbox';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

interface HorizontalPhotoStripProps {
  label: string;
  title: string;
  images: ImageAsset[];
}

export function HorizontalPhotoStrip({ label, title, images }: HorizontalPhotoStripProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const suppressClickRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const updateProgress = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setProgress(max > 0 ? track.scrollLeft / max : 0);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    updateProgress();
    track.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      track.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [updateProgress]);

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const item = track.querySelector<HTMLElement>('.strip-item');
    const amount = (item?.offsetWidth ?? track.clientWidth * 0.7) * 1.15;
    track.scrollBy({ left: amount * direction, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section className="strip">
      <div className="container">
        <div className="strip-head">
          <div>
            <span className="eyebrow">{label}</span>
            <h2 className="strip-title">{title}</h2>
          </div>
          <div className="strip-controls">
            <button
              type="button"
              className="strip-button"
              onClick={() => scrollByPage(-1)}
              aria-label="Scroll photographs left"
            >
              <ArrowLeft aria-hidden="true" size={16} />
            </button>
            <button
              type="button"
              className="strip-button"
              onClick={() => scrollByPage(1)}
              aria-label="Scroll photographs right"
            >
              <ArrowRight aria-hidden="true" size={16} />
            </button>
          </div>
        </div>

        <div
          className="strip-track"
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label={`${title}. Drag, scroll or use the arrow keys.`}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            const track = trackRef.current;
            if (!track) return;
            dragRef.current = {
              active: true,
              startX: event.clientX,
              scrollLeft: track.scrollLeft,
              moved: false,
            };
            suppressClickRef.current = false;
            track.dataset.dragging = 'true';
            track.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            const track = trackRef.current;
            if (!track || !dragRef.current.active) return;
            const delta = event.clientX - dragRef.current.startX;
            if (Math.abs(delta) > 6) dragRef.current.moved = true;
            if (dragRef.current.moved) {
              track.scrollLeft = dragRef.current.scrollLeft - delta;
            }
          }}
          onPointerUp={(event) => {
            const track = trackRef.current;
            if (!track) return;
            dragRef.current.active = false;
            track.dataset.dragging = 'false';
            try {
              track.releasePointerCapture?.(event.pointerId);
            } catch {
              /* pointer capture may already be released */
            }
            if (dragRef.current.moved) {
              suppressClickRef.current = true;
              window.setTimeout(() => {
                suppressClickRef.current = false;
              }, 80);
            }
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
            if (trackRef.current) trackRef.current.dataset.dragging = 'false';
          }}
        >
          {images.map((image, index) => (
            <figure className="strip-item" key={image.id}>
              <button
                type="button"
                className="strip-item-button"
                onClick={() => {
                  if (!suppressClickRef.current) setActiveIndex(index);
                }}
                aria-label={`Open photograph: ${image.caption}`}
              >
                <img
                  src={image.src}
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
                <figcaption>{image.caption}</figcaption>
              </button>
            </figure>
          ))}
        </div>

        <div className="strip-progress" aria-hidden="true">
          <span style={{ width: `${Math.max(progress * 100, 8)}%` }} />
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
