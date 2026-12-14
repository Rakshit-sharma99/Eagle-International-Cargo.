import { useEffect, useRef, useState } from 'react';
import { drawFlatMap, globeDots, ORIGIN } from '../../geo/land.js';
import { lockScroll, prefersReducedMotion } from '../../motion/lenis.js';
import { services } from '../../content/company.js';

const KEY = 'eagle-intro-seen';

function shouldShow() {
  if (prefersReducedMotion()) return false;
  try {
    return !window.sessionStorage.getItem(KEY);
  } catch {
    return true;
  }
}

// Marks the page as ready so the hero's text animations start.
function markReady() {
  document.documentElement.classList.add('is-ready');
}

// Intro screen: dotted world map, services ticking past, a counter, then a wipe.
export default function Preloader() {
  const [phase, setPhase] = useState(() => (shouldShow() ? 'count' : 'done'));
  const [active, setActive] = useState(0);
  const counter = useRef(null);
  const bar = useRef(null);
  const map = useRef(null);
  const names = services.map((s) => s.title.replace(/ (Services|Solutions|Support)$/, ''));

  useEffect(() => {
    if (phase === 'done') {
      markReady();
      return undefined;
    }
    if (phase !== 'count') return undefined;
    lockScroll(true);
    window.scrollTo(0, 0);
    let raf = 0;
    let tick = 0;
    const start = performance.now();
    const duration = 2300;
    // Draw the map on the next frame, then warm the globe's dot cache.
    const t1 = setTimeout(() => {
      if (map.current) drawFlatMap(map.current, { color: 'rgba(255,255,255,.28)', dot: 1.5, step: 1.8, highlight: ORIGIN }).catch(() => {});
      globeDots().catch(() => {});
    }, 30);
    const loop = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      const n = Math.round(e * 100);
      if (counter.current) counter.current.textContent = String(n).padStart(3, '0');
      if (bar.current) bar.current.style.transform = `scaleX(${e})`;
      if (t < 1) raf = requestAnimationFrame(loop);
      else setPhase('exit');
    };
    raf = requestAnimationFrame(loop);
    tick = setInterval(() => setActive((a) => (a + 1) % names.length), 380);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(tick);
      clearTimeout(t1);
    };
  }, [phase, names.length]);

  useEffect(() => {
    if (phase !== 'exit') return undefined;
    try {
      window.sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage unavailable: intro simply shows again next time */
    }
    lockScroll(false);
    // The curtain lifts from the bottom, so the hero copy starts sweeping in once
    // the lower half is clear rather than behind it.
    const t0 = setTimeout(markReady, 450);
    const t = setTimeout(() => setPhase('done'), 1100);
    return () => {
      clearTimeout(t0);
      clearTimeout(t);
      markReady();
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div className={`preloader fixed inset-0 z-[80] bg-black text-white ${phase === 'exit' ? 'is-leaving' : ''}`} aria-hidden="true">
      <canvas ref={map} className="absolute right-0 bottom-0 h-[60svh] w-[min(1100px,90vw)] opacity-70" />
      <div className="relative h-full px-6 sm:px-16 flex flex-col justify-center">
        <p className="display text-xl sm:text-2xl tracking-normal preloader-rise">Eagle International &amp; Cargo</p>
        <ul className="label mt-10 space-y-1.5">
          {names.map((n, i) => (
            <li key={n} className={`transition-colors duration-200 ${i === active ? 'text-white' : 'text-white/30'}`}>
              {i === active ? '▸ ' : '  '}
              {n}
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute inset-x-6 sm:inset-x-16 bottom-8 flex items-end justify-between gap-6">
        <p className="label text-white/50">Your Trust. Our Commitment. Global Connections.</p>
        <p className="display text-5xl sm:text-7xl tabular-nums" ref={counter}>000</p>
      </div>
      <div className="absolute left-0 bottom-0 h-[2px] w-full origin-left bg-[#ff7a1a]" ref={bar} style={{ transform: 'scaleX(0)' }} />
    </div>
  );
}
