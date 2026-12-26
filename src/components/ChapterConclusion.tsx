import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter } from '../data/chapters';
import type { ImageAsset } from '../data/media/images';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface ChapterConclusionProps {
  chapter: Chapter;
  nextChapter: Chapter;
  image?: ImageAsset;
}

export function ChapterConclusion({ chapter, nextChapter, image }: ChapterConclusionProps) {
  const rootRef = useRef<HTMLAnchorElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.chapter-outro-media img', {
        scale: 1.12,
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 80%', once: true },
      });
      gsap.from('.chapter-outro-kicker, .chapter-outro-title, .chapter-outro-cta', {
        y: 30,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top 72%', once: true },
      });
      gsap.to('.chapter-outro-media img', {
        yPercent: -6,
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
    <Link
      ref={rootRef}
      className={`chapter-outro chapter-outro--${nextChapter.id}`}
      to={chapter.next.to}
      aria-label={`Next chapter: ${nextChapter.name}`}
    >
      {image ? (
        <figure className="chapter-outro-media" aria-hidden="true">
          <img
            src={image.src}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </figure>
      ) : null}
      <span className="chapter-outro-shade" aria-hidden="true" />
      <span className="chapter-outro-inner">
        <span className="chapter-outro-kicker">{chapter.next.label}</span>
        <span className="chapter-outro-title">{nextChapter.name}</span>
        <span className="chapter-outro-cta">
          Continue to the {nextChapter.name} chapter
          <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
