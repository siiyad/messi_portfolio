const fs = require('fs');
const path = 'C:\\Users\\mhd siyad\\Downloads\\messi-main\\messi-main\\src\\components\\Footer.tsx';
let c = fs.readFileSync(path, 'utf8');

// 1. Replace the imports
c = c.replace(
  `import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);`,
  `import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';`
);

// 2. Replace the whole entrance-animation effect (from the comment to the end of that useEffect)
const startMarker = '  // ---- GSAP entrance animations ----';
const endMarker = '  // ---- Crossfade between MESSI and THE GOAT on hover ----';
const start = c.indexOf(startMarker);
const end = c.indexOf(endMarker);
if (start < 0 || end < 0) {
  console.error('markers not found', start, end);
  process.exit(1);
}

const newBlock = `  // ---- Footer entrance animations ----
  // One-shot: the timeline is built paused and played the first time the
  // footer scrolls into view. The old version used ScrollTrigger with
  // 'play none none reverse', which made the whole footer fade back out
  // every time the user scrolled up.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    let observer: IntersectionObserver | null = null;
    let ctx: gsap.Context | null = null;

    ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });

      // 1. "MESSI" character reveal
      if (messiLayerRef.current) {
        const el = messiLayerRef.current;
        const text = el.textContent ?? '';
        el.innerHTML = text
          .split('')
          .map(
            (ch) =>
              \`<span class="footer-char inline-block will-change-transform">\${
                ch === ' ' ? '&nbsp;' : ch
              }</span>\`
          )
          .join('');

        const chars = el.querySelectorAll('.footer-char');
        gsap.set(chars, { yPercent: 110, opacity: 0, rotateX: -75 });
        gsap.set(el, { overflow: 'hidden', perspective: 800 });

        tl.fromTo(
          chars,
          { yPercent: 110, opacity: 0, rotateX: -75 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 1.4,
            stagger: 0.09,
            ease: 'power4.out',
          },
          0
        );
      }

      // 2. Stars pop in
      if (starsRef.current) {
        tl.fromTo(
          starsRef.current.children,
          { scale: 0, opacity: 0, rotation: -180 },
          {
            scale: 1,
            opacity: 1,
            rotation: 0,
            duration: 0.9,
            stagger: 0.14,
            ease: 'back.out(2.4)',
          },
          0.9
        );
      }

      // 3. Tagline word reveal
      if (taglineRef.current) {
        const tagEl = taglineRef.current;
        const tagText = tagEl.textContent ?? '';
        tagEl.innerHTML = tagText
          .split(' ')
          .map(
            (w) =>
              \`<span class="inline-block overflow-hidden align-bottom"><span class="inline-block footer-tag-word">\${w}&nbsp;</span></span>\`
          )
          .join('');

        const words = tagEl.querySelectorAll('.footer-tag-word');
        gsap.set(words, { yPercent: 120, opacity: 0 });

        tl.fromTo(
          words,
          { yPercent: 120, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.06,
            ease: 'power3.out',
          },
          1.1
        );
      }

      // 4. Path rail draws + stops fade in
      if (pathLineRef.current) {
        tl.fromTo(
          pathLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            duration: 1.4,
            ease: 'power3.inOut',
          },
          1.3
        );
      }

      if (pathRef.current) {
        tl.fromTo(
          pathRef.current.querySelectorAll('.path-stop'),
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
          },
          1.5
        );
      }

      // 5. Return strip
      if (returnStripRef.current) {
        tl.fromTo(
          returnStripRef.current,
          { y: 40, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 1.1,
            ease: 'power3.out',
          },
          1.7
        );
      }

      // 6. Bottom bar
      if (bottomBarRef.current) {
        tl.fromTo(
          bottomBarRef.current.children,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
          },
          1.9
        );
      }

      // Play once, the first time the footer is visible.
      if (typeof IntersectionObserver === 'undefined') {
        tl.play();
        return;
      }

      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          tl.play();
          observer?.disconnect();
          observer = null;
        },
        { threshold: 0.1, rootMargin: '0px 0px -8% 0px' }
      );
      observer.observe(footer);
    }, footerRef);

    return () => {
      observer?.disconnect();
      ctx?.revert();
    };
  }, []);

`;

c = c.substring(0, start) + newBlock + c.substring(end);
fs.writeFileSync(path, c);
console.log('Footer rewritten');
