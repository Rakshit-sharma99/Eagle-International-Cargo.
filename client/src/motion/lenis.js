import Lenis from 'lenis';

// One Lenis instance for the whole site. Lenis drives the real window scroll,
// so native scroll events (and useScrollProgress) keep working.
let lenis = null;
let frame = 0;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const getLenis = () => lenis;

export function startLenis() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9, touchMultiplier: 1.4, smoothWheel: true });
  const raf = (t) => {
    lenis?.raf(t);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);
  return lenis;
}

export function stopLenis() {
  cancelAnimationFrame(frame);
  lenis?.destroy();
  lenis = null;
}

export function lockScroll(locked) {
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle('scroll-locked', locked);
}

export function scrollToTarget(target, opts = {}) {
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: opts.immediate ? 'auto' : 'smooth' });
  else target?.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' });
}
