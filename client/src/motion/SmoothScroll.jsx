import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollToTarget, startLenis, stopLenis } from './lenis.js';

// Starts Lenis, scrolls smoothly to same-page #anchors, and resets scroll on route change.
export default function SmoothScroll() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    startLenis();
    return () => stopLenis();
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href*="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      scrollToTarget(el);
      window.history.replaceState(null, '', url.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (!hash) {
      scrollToTarget(0, { immediate: true });
      return undefined;
    }
    const t = setTimeout(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) scrollToTarget(el, { immediate: true });
    }, 80);
    return () => clearTimeout(t);
    // Only on page change; same-page anchors are handled by the click listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
