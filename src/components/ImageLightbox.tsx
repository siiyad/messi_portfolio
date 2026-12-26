import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ImageAsset } from '../data/media/images';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';

interface ImageLightboxProps {
  images: ImageAsset[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function ImageLightbox({ images, index, onClose, onNavigate }: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const current = index === null ? undefined : images[index];
  const isOpen = Boolean(current);
  useLockBodyScroll(isOpen);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || index === null || images.length === 0) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onNavigate((index - 1 + images.length) % images.length);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNavigate((index + 1) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, index, isOpen, onNavigate]);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-labelledby="lightbox-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {current && index !== null ? (
        <>
          <div className="lightbox-top">
            <span className="lightbox-count">
              {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>
            <button type="button" className="lightbox-close" onClick={onClose}>
              <X aria-hidden="true" size={14} /> Close
            </button>
          </div>

          <div className="lightbox-stage">
            <button
              type="button"
              className="lightbox-nav lightbox-prev"
              onClick={() => onNavigate((index - 1 + images.length) % images.length)}
              aria-label="Previous photograph"
            >
              <ChevronLeft aria-hidden="true" size={22} />
            </button>
            <img key={current.id} src={current.src} alt={current.alt} />
            <button
              type="button"
              className="lightbox-nav lightbox-next"
              onClick={() => onNavigate((index + 1) % images.length)}
              aria-label="Next photograph"
            >
              <ChevronRight aria-hidden="true" size={22} />
            </button>
          </div>

          <div className="lightbox-caption">
            <div>
              <h3 id="lightbox-title">{current.caption}</h3>
              <p>{current.alt}</p>
            </div>
            <p className="lightbox-credit">
              {current.credit.author} · {current.credit.license}
              <br />
              <a href={current.credit.sourceUrl} target="_blank" rel="noreferrer">
                View source
              </a>
            </p>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
