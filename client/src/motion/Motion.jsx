import { createElement, Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getLenis, prefersReducedMotion } from './lenis.js';

// True once the element has scrolled into view (stays true).
export function useInView({ threshold = 0, rootMargin = '0px 0px 12% 0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin]);
  return [ref, inView];
}

// Fades and lifts its children in when scrolled into view.
export function Reveal({ as = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, inView] = useInView();
  return createElement(
    as,
    { ref, className: `reveal-up ${inView ? 'is-in' : ''} ${className}`, style: { transitionDelay: `${delay}s` }, ...rest },
    children,
  );
}

// Text fills in left-to-right with a blue leading edge when scrolled into view.
export function Sweep({ as = 'span', className = '', children }) {
  const [ref, inView] = useInView({ rootMargin: '0px 0px -10% 0px' });
  return createElement(as, { ref, className: `sweep sweep-auto ${inView ? 'is-in' : ''} ${className}` }, children);
}

// Words slide up out of a mask, one after another. Screen readers get the plain text.
export function SplitText({ text, as = 'span', className = '', delay = 0, step = 0.055, wordClass = '' }) {
  const [ref, inView] = useInView();
  const words = text.split(' ');
  return createElement(
    as,
    { ref, className: `split ${inView ? 'is-in' : ''} ${className}` },
    <>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-mask" aria-hidden="true">
            <span className={`split-word ${wordClass}`} style={{ transitionDelay: `${delay + i * step}s` }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </>,
  );
}

// Text sweeps in left to right with a glowing edge, one line after another, once
// the page is ready (html.is-ready). Lines are found by measuring where the words
// wrap in a hidden copy, so each real line gets its own sweep and delay.
export function WipeText({ text, as = 'span', className = '', delay = 0, step = 0.1, active = true }) {
  const measure = useRef(null);
  const [lines, setLines] = useState(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const el = measure.current;
    if (!el) return undefined;
    const compute = () => {
      const out = [];
      let top = null;
      let line = [];
      for (const w of el.children) {
        const t = w.offsetTop;
        if (top === null || Math.abs(t - top) > 1) {
          if (line.length) out.push(line.join(' '));
          line = [];
          top = t;
        }
        line.push(w.textContent.trim());
      }
      if (line.length) out.push(line.join(' '));
      setLines((prev) => (prev && prev.length === out.length && prev.every((l, i) => l === out[i]) ? prev : out));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    document.fonts?.ready.then(compute);
    return () => ro.disconnect();
  }, [text]);

  return createElement(
    as,
    { className: `wipe ${active ? '' : 'is-waiting'} ${className}` },
    <>
      <span className="sr-only">{text}</span>
      <span ref={measure} className="wipe-measure" aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>{w} </span>
        ))}
      </span>
      <span aria-hidden="true">
        {(lines || [text]).map((l, i) => (
          <span key={i} className="wipe-line" style={{ '--d': `${delay + i * step}s` }}>
            {l}
          </span>
        ))}
      </span>
    </>,
  );
}

// Progress of an element through the viewport, written to --v (0 when its top is
// at 85% of the screen, 1 when its top reaches 25%).
export function useViewProgress(start = 0.85, end = 0.25) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top;
      const v = Math.min(1, Math.max(0, (start * vh - top) / ((start - end) * vh)));
      el.style.setProperty('--v', v.toFixed(4));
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
  }, [start, end]);
  return ref;
}

// Each word brightens as the paragraph scrolls up the screen.
export function ScrubText({ text, className = '' }) {
  const ref = useViewProgress(0.9, 0.35);
  const words = text.split(' ');
  return (
    <p ref={ref} className={`scrub ${className}`} style={{ '--n': words.length }}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="scrub-word" style={{ '--i': i }}>
          {w}{' '}
        </span>
      ))}
    </p>
  );
}

// Endless ticker that speeds up and reverses with the scroll.
export function Marquee({ items, className = '', itemClass = '', separator = '✦' }) {
  const track = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let x = 0;
    let dir = 1;
    let frame = 0;
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
    });
    if (track.current) io.observe(track.current);
    const tick = () => {
      const el = track.current;
      if (el && onScreen) {
        const v = getLenis()?.velocity ?? 0;
        if (Math.abs(v) > 0.1) dir = Math.sign(v);
        x -= dir * (0.55 + Math.min(Math.abs(v), 60) * 0.18);
        const half = el.scrollWidth / 2;
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        el.style.transform = `translate3d(${x}px,0,0)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);
  const row = (copy) =>
    items.flatMap((it, i) => [
      <span key={`${copy}i${i}`} className={itemClass}>{it}</span>,
      <span key={`${copy}s${i}`} className="opacity-40">{separator}</span>,
    ]);
  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={track} className="flex w-max items-center gap-8 pr-8 whitespace-nowrap will-change-transform" aria-hidden="true">
        {row('a')}
        {row('b')}
      </div>
      <span className="sr-only">{items.join(', ')}</span>
    </div>
  );
}

// Pulls its child gently toward the pointer.
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate3d(${dx}px,${dy}px,0)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={leave} className={`magnetic inline-block ${className}`}>
      {children}
    </span>
  );
}

// A ring that trails the mouse and grows over links and buttons (desktop only).
export function Cursor() {
  const ring = useRef(null);
  const dot = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || prefersReducedMotion()) return undefined;
    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    let frame = 0;
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    const onOver = (e) => {
      const hot = e.target.closest?.('a,button,input,select,textarea,label,[data-cursor]');
      ring.current?.classList.toggle('is-hot', Boolean(hot));
    };
    const tick = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    frame = requestAnimationFrame(tick);
    document.documentElement.classList.add('has-cursor');
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);
  return (
    <div className="cursor-layer" aria-hidden="true">
      <div ref={ring} className="cursor-ring" />
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}

// Small speedometer that reads Lenis's scroll velocity.
export function SpeedReadout({ className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    let speed = 0;
    let last = 0;
    let lastY = window.scrollY;
    let frame = 0;
    const tick = () => {
      const lenisV = getLenis()?.velocity;
      const v = lenisV ?? window.scrollY - lastY;
      lastY = window.scrollY;
      speed += (Math.min(Math.abs(v) * 2.2, 140) - speed) * 0.1;
      const shown = Math.round(speed);
      if (ref.current && shown !== last) {
        last = shown;
        ref.current.textContent = String(shown).padStart(2, '0');
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <p className={`label ${className}`} aria-hidden="true">
      <span ref={ref}>00</span> km/h
    </p>
  );
}

// Thin border light: an orange arc that circles slowly; on hover it glides to
// wherever the pointer is around the shape. Pure CSS paint, no blur.
export function RingLight({ className = '', children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still = prefersReducedMotion();
    let angle = 0;
    let target = null;
    let visible = true;
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(el);
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      let a = (Math.atan2(dx, -dy) * 180) / Math.PI;
      // take the short way round from the current angle
      const cur = ((angle % 360) + 360) % 360;
      let d = a - cur;
      d = ((d + 540) % 360) - 180;
      target = angle + d;
    };
    const onLeave = () => {
      target = null;
    };
    const tick = () => {
      if (visible) {
        if (target === null) angle += still ? 0 : 0.6;
        else angle += (target - angle) * 0.14;
        el.style.setProperty('--ring-a', `${angle.toFixed(1)}deg`);
      }
      frame = requestAnimationFrame(tick);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);
  return (
    <div ref={ref} className={`ring-light ${className}`}>
      {children}
    </div>
  );
}
