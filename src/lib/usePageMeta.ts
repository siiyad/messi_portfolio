import { useEffect } from 'react';

const setMeta = (attribute: 'name' | 'property', key: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const setCanonical = (href: string) => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = href;
};

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
}

/**
 * Keeps the document head in sync with the active chapter. The base tags live
 * in index.html; this only updates the values that change per route.
 */
export function usePageMeta({ title, description, path, image }: PageMeta) {
  useEffect(() => {
    const canonicalUrl = new URL(path, 'https://siiyad-messi.vercel.app').toString();
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    if (image) {
      setMeta('property', 'og:image', image);
      setMeta('name', 'twitter:image', image);
    }
    setCanonical(canonicalUrl);

    return () => {
      setMeta('name', 'description', '');
      setMeta('property', 'og:url', '');
    };
  }, [title, description, path, image]);
}
