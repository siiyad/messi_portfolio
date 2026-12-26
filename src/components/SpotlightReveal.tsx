import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ImageAsset } from '../data/media/images';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface SpotlightRevealProps {
  image: ImageAsset;
  label: string;
  title: string;
  body: string[];
  note: string;
  reverse?: boolean;
}

export function SpotlightReveal({
  image,
  label,
  title,
  body,
  note,
  reverse = false,
}: SpotlightRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      const mask = root.querySelector('.spotlight-mask');
      const media = root.querySelector('.spotlight-media img');
      const copy = root.querySelectorAll('.spotlight-copy > *');

      if (reducedMotion) {
        gsap.set(mask, { scaleY: 0 });
        gsap.set(media, { scale: 1 });
        gsap.set(copy, { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        mask,
        { scaleY: 1 },
        {
          scaleY: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            end: 'bottom 62%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        media,
        { scale: 1.14 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 82%',
            end: 'bottom 62%',
            scrub: 0.7,
          },
        }
      );

      gsap.from(copy, {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top 72%', once: true },
      });
    }, rootRef);

    return () => context.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className={`spotlight${reverse ? ' spotlight--reverse' : ''}`}>
      <figure className="spotlight-media">
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
        />
        <span className="spotlight-mask" aria-hidden="true" />
        <figcaption className="figure-caption">
          <span>{image.caption}</span>
          <span>{image.credit.author}</span>
        </figcaption>
      </figure>

      <div className="spotlight-copy">
        <span className="eyebrow">{label}</span>
        <h3>{title}</h3>
        {body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="spotlight-note">{note}</p>
      </div>
    </div>
  );
}
