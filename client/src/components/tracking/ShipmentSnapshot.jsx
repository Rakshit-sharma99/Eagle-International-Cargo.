import { useEffect, useRef } from 'react';
import StatusBadge from './StatusBadge.jsx';

// Right-hand card of the /track hero. Static SVG/CSS only (no frame loops):
//  - before a search: where to find the AWB number on the receipt
//  - live result:     route card, From → To with the plane at the current step
//  - other results:   one-line summary pointing to the details below
const STATUS_POS = { booked: 0.08, picked_up: 0.15, arrived: 0.35, in_transit: 0.55, out_for_delivery: 0.82, delivered: 1 };

function journeyFraction(data) {
  const steps = data.progress ?? [];
  const i = steps.findIndex((s) => s.state === 'current');
  if (steps.length > 1 && i >= 0) return i / (steps.length - 1);
  return STATUS_POS[data.status?.code] ?? 0.4;
}

// point and heading on the arc M 40 120 Q 240 10 440 120
function onArc(t) {
  const [x0, y0, cx, cy, x1, y1] = [40, 120, 240, 10, 440, 120];
  const u = 1 - t;
  const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
  const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
  const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx);
  const dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy);
  return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI };
}

function Card({ children, className = '' }) {
  return (
    <div className={`snapshot relative overflow-hidden rounded-[2rem] border border-line bg-white p-7 sm:p-9 ${className}`}>
      {children}
    </div>
  );
}

const TILT = -20; // resting view: slightly from above
const SPIN = 22.5; // degrees per second when idle (one turn in 16 s)

// Spins on its own; hovering stops it; drag (or arrow keys) turns it any way,
// with a little momentum. Only `transform` changes, and the frame loop sleeps
// when the box is off-screen or standing still.
function useParcelSpin() {
  const stage = useRef(null);
  const box = useRef(null);
  useEffect(() => {
    const el = stage.current;
    const b = box.current;
    if (!el || !b) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { x: TILT, y: -30, vx: 0, vy: 0, speed: still ? 0 : SPIN, hover: false, drag: null, visible: true, frame: 0, last: 0 };
    const apply = () => { b.style.transform = `rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`; };
    const tick = (t) => {
      const dt = Math.min(0.05, (t - (s.last || t)) / 1000);
      s.last = t;
      const target = s.hover || still ? 0 : SPIN;
      s.speed += (target - s.speed) * Math.min(1, dt * 4); // ease in/out of the spin
      if (!s.drag) {
        s.y += (s.speed + s.vy) * dt;
        s.x += s.vx * dt;
        s.vx *= Math.pow(0.04, dt); // momentum fades in about a second
        s.vy *= Math.pow(0.04, dt);
        if (!s.hover) s.x += (TILT - s.x) * Math.min(1, dt * 2); // settle back to the resting tilt
      }
      apply();
      const moving = s.drag || Math.abs(s.speed) > 0.05 || Math.abs(s.vx) + Math.abs(s.vy) > 0.5 || (!s.hover && Math.abs(TILT - s.x) > 0.1);
      s.frame = s.visible && moving ? requestAnimationFrame(tick) : 0;
      if (!s.frame) s.last = 0;
    };
    const wake = () => { if (!s.frame && s.visible) s.frame = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; wake(); });
    io.observe(el);

    const enter = (e) => { if (e.pointerType === 'mouse') { s.hover = true; wake(); } };
    const leave = (e) => { if (e.pointerType === 'mouse' && !s.drag) { s.hover = false; wake(); } };
    const down = (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      s.hover = true;
      s.drag = { x: e.clientX, y: e.clientY, t: performance.now() };
      s.vx = s.vy = 0;
      el.classList.add('is-dragging');
      wake();
    };
    const move = (e) => {
      if (!s.drag) return;
      const now = performance.now();
      const dx = e.clientX - s.drag.x;
      const dy = e.clientY - s.drag.y;
      const dt = Math.max(1, now - s.drag.t) / 1000;
      s.y += dx * 0.5;
      s.x = Math.max(-88, Math.min(88, s.x - dy * 0.5)); // up to straight above / below
      s.vy = (dx * 0.5) / dt;
      s.vx = (-dy * 0.5) / dt;
      s.drag = { x: e.clientX, y: e.clientY, t: now };
    };
    const up = (e) => {
      if (!s.drag) return;
      s.drag = null;
      el.classList.remove('is-dragging');
      if (e.pointerType !== 'mouse' || !el.matches(':hover')) s.hover = false;
      wake();
    };
    const key = (e) => {
      const step = { ArrowLeft: [0, -20], ArrowRight: [0, 20], ArrowUp: [20, 0], ArrowDown: [-20, 0] }[e.key];
      if (!step) return;
      e.preventDefault();
      s.hover = true;
      s.x = Math.max(-88, Math.min(88, s.x + step[0]));
      s.y += step[1];
      apply();
    };
    const blur = () => { s.hover = false; wake(); };

    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', key);
    el.addEventListener('blur', blur);
    apply();
    wake();
    return () => {
      cancelAnimationFrame(s.frame);
      io.disconnect();
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('keydown', key);
      el.removeEventListener('blur', blur);
    };
  }, []);
  return { stage, box };
}

const BARS = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2];

// Real 3D cardboard box (CSS 3D, six faces). Only `transform` changes, which
// the browser composites on the GPU, so turning it costs no repaints.
function Parcel({ awb }) {
  const shown = awb || 'XXXXX-XXXXX';
  const { stage, box } = useParcelSpin();
  return (
    <div
      ref={stage}
      className="parcel-stage"
      role="img"
      tabIndex={0}
      aria-label={`Parcel with a label showing AWB number ${shown}. Drag or use the arrow keys to turn it.`}
    >
      <div className="parcel-shadow" />
      <div className="parcel-tilt">
        <div ref={box} className="parcel-box">
          <div className="pf pf-front">
            <div className="pf-tape-v" />
            <div className="parcel-label">
              <div className="parcel-label-head">EAGLE · CARGO</div>
              <div className="parcel-label-k">AWB NO.</div>
              <div className="parcel-label-v">{shown}</div>
              <div className="parcel-bars">
                {BARS.map((w, i) => <i key={i} style={{ width: w }} />)}
              </div>
            </div>
          </div>
          <div className="pf pf-back">
            <div className="pf-tape-v" />
            <div className="parcel-arrows">↑↑<span>THIS SIDE UP</span></div>
          </div>
          <div className="pf pf-right">
            <div className="parcel-tag">
              <span className="parcel-tag-hole" />
              <b>AWB</b>
              <span>{shown.slice(0, 5)}</span>
              <span>{shown.slice(5, 11)}</span>
            </div>
          </div>
          <div className="pf pf-left">
            <div className="parcel-fragile">FRAGILE<span>Handle with care</span></div>
          </div>
          <div className="pf pf-top"><div className="pf-tape-h" /></div>
          <div className="pf pf-bottom"><div className="pf-tape-h" /></div>
        </div>
      </div>
    </div>
  );
}

function Receipt({ searching, awb }) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="label text-muted">{searching ? 'Checking couriers' : 'Where to find it'}</p>
        {searching && <span className="snap-dots" aria-hidden="true"><i /><i /><i /></span>}
      </div>
      <p className="display mt-5 text-2xl leading-tight sm:text-3xl">
        {searching ? 'Finding your shipment…' : 'The number on your parcel tag'}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {searching
          ? 'We check each courier automatically. This can take a few seconds.'
          : 'Look for “AWB No.” on the parcel label or your booking slip. It looks like XXXXX-XXXXX.'}
      </p>
      <div className="mt-6">
        <Parcel awb={awb} />
      </div>
    </Card>
  );
}

function Route({ data }) {
  const t = Math.min(1, Math.max(0, journeyFraction(data)));
  const p = onArc(t);
  const last = data.lastEvent && [data.lastEvent.date, data.lastEvent.time].filter(Boolean).join(', ');

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <p className="label text-muted">Live status</p>
        <StatusBadge status={data.status} />
      </div>
      <p className="display mt-5 text-2xl leading-tight sm:text-3xl">{data.status?.label ?? 'In progress'}</p>
      <p className="mt-1 text-sm text-muted">
        Carried by <span className="font-semibold text-ink">{data.carrier.name}</span>
      </p>

      <svg viewBox="0 0 480 140" className="mt-6 w-full" aria-hidden="true">
        <path d="M 40 120 Q 240 10 440 120" fill="none" stroke="#e6e8ee" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
        <path
          className="route-done"
          d="M 40 120 Q 240 10 440 120"
          fill="none"
          stroke="url(#route-g)"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength="1"
          style={{ '--t': t }}
        />
        <defs>
          <linearGradient id="route-g" x1="0" x2="1">
            <stop offset="0" stopColor="#ffb057" />
            <stop offset="1" stopColor="#e8590c" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="120" r="6" fill="#e8590c" />
        <circle cx="440" cy="120" r="6" fill={t >= 1 ? '#e8590c' : '#fff'} stroke="#c9ced8" strokeWidth="2" />
        <g transform={`translate(${p.x} ${p.y}) rotate(${p.a})`}>
          <circle r="17" fill="#fff" stroke="#ffd2ad" />
          <path transform="translate(-10 -10)" fill="#e8590c" d="M1 10.8 6.5 10 4.5 4H6.6l4.6 6H17a1.6 1.6 0 0 1 0 3.2h-5.8L6.6 19H4.5l2-6L1 12.2z" />
        </g>
      </svg>

      <div className="mt-1 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="label text-muted">From</p>
          <p className="mt-1 truncate text-lg font-bold">{data.origin || '—'}</p>
        </div>
        <div className="min-w-0 text-right">
          <p className="label text-muted">To</p>
          <p className="mt-1 truncate text-lg font-bold">{data.destination || '—'}</p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
        <div>
          <dt className="label text-muted">Latest update</dt>
          <dd className="mt-1 font-semibold">{last || '—'}</dd>
        </div>
        <div>
          <dt className="label text-muted">Expected</dt>
          <dd className="mt-1 font-semibold">{data.expectedDelivery || '—'}</dd>
        </div>
      </dl>
    </Card>
  );
}

function Summary({ data }) {
  const lookup = data.mode === 'lookup';
  const likely = lookup ? data.candidates.find((c) => c.likely) : null;
  return (
    <Card>
      <p className="label text-muted">{lookup ? 'Courier check' : 'Recognised'}</p>
      <p className="display mt-5 text-2xl leading-tight sm:text-3xl">
        {lookup ? (likely ? `Most likely ${likely.name}` : 'Booked with another courier') : `A ${data.carrier.name} number`}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {lookup ? 'Your options are listed just below. We copy the number for you when you open one.' : `Open ${data.carrier.name}’s tracking page just below to see the live status.`}
      </p>
      <p className="display mt-8 break-all text-3xl tracking-wide text-ink/80">{data.trackingNumber}</p>
    </Card>
  );
}

export default function ShipmentSnapshot({ status, data, awb }) {
  if (status === 'success' && data?.mode === 'live') return <Route data={data} />;
  if (status === 'success' && data) return <Summary data={data} />;
  return <Receipt searching={status === 'loading'} awb={status === 'loading' ? awb : ''} />;
}
