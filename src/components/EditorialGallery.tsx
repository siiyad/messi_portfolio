import { useState } from 'react';
import type { ImageAsset } from '../data/media/images';
import { ImageLightbox } from './ImageLightbox';

interface EditorialGalleryProps {
  label: string;
  title: string;
  intro: string;
  images: ImageAsset[];
}

export function EditorialGallery({ label, title, intro, images }: EditorialGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div>
      <div className="section-head">
        <span className="eyebrow">{label}</span>
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="section-note">{intro}</p>
        </div>
      </div>

      <div className="section-body editorial-grid">
        {images.map((image, index) => (
          <figure className="gallery-tile" key={image.id}>
            <button
              type="button"
              className="gallery-tile-button"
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
              />
            </button>
            <figcaption>
              <span>
                <strong>{image.caption}</strong>
                {image.year ? ` · ${image.year}` : ''}
              </span>
              <span>{image.credit.author}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <ImageLightbox
        images={images}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onNavigate={setActiveIndex}
      />
    </div>
  );
}
