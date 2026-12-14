import { useEffect, useRef } from 'react';

// Tracks how far the page has scrolled through an element (0 at its top, 1 when
// its bottom reaches the bottom of the viewport). The value is written to the
// element as the CSS variable --p so styles can animate without re-rendering.
// An optional callback receives the same value for logic that needs it in JS.
export function useScrollProgress(onProgress) {
  const ref = useRef(null);
  const callback = useRef(onProgress);
  callback.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : rect.top < 0 ? 1 : 0;
      el.style.setProperty('--p', p.toFixed(4));
      callback.current?.(p, el);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return ref;
}
