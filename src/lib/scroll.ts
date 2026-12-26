import type Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

export function registerLenis(instance: Lenis | null): void {
  lenisInstance = instance;
}

export function scrollToTop(immediate = true): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate, force: true });
    return;
  }
  window.scrollTo({ top: 0, left: 0, behavior: immediate ? 'auto' : 'smooth' });
}

export function scrollToElement(target: HTMLElement, offset = 0, immediate = false): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset, immediate, force: true });
    return;
  }
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY + offset);
  window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
}

export function scrollToHash(hash: string): void {
  const id = hash.replace(/^#/, '');
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  scrollToElement(target, -88);
}
