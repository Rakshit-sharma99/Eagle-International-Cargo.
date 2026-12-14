import { useEffect, useRef } from 'react';
import { drawFlatMap } from '../../geo/land.js';

// Illustration for "Where is your shipment?": a faint dotted world map, a route
// that draws itself, and a parcel that travels the checkpoints on a loop.
const ROUTE = 'M60 330 C 150 330, 170 210, 250 205 S 380 270, 450 230 S 560 110, 640 95';
const STOPS = [
  { x: 60, y: 330, label: 'Booked', anchor: 'start', dy: 34 },
  { x: 250, y: 205, label: 'In transit', anchor: 'middle', dy: -22 },
  { x: 450, y: 230, label: 'Out for delivery', anchor: 'middle', dy: 36 },
  { x: 640, y: 95, label: 'Delivered', anchor: 'end', dy: -22 },
];

export default function RouteArt({ active }) {
  const map = useRef(null);
  useEffect(() => {
    if (map.current) drawFlatMap(map.current, { color: 'rgba(18,20,23,.16)', dot: 1.6, step: 2.2 }).catch(() => {});
  }, []);

  return (
    <div className={`route-art ${active ? 'is-on' : ''}`} aria-hidden="true">
      <canvas ref={map} className="absolute inset-0 h-full w-full" />
      <svg viewBox="0 0 700 420" className="relative h-full w-full overflow-visible">
        <path d={ROUTE} fill="none" stroke="#d9dce1" strokeWidth="2" strokeDasharray="6 8" />
        <path className="route-draw" d={ROUTE} fill="none" stroke="#ff7a1a" strokeWidth="2.5" strokeLinecap="round" pathLength="1" />
        {STOPS.map((s, i) => (
          <g key={s.label} className="route-stop" style={{ '--i': i }}>
            <circle className="route-pulse" cx={s.x} cy={s.y} r="14" fill="#ff7a1a" />
            <circle cx={s.x} cy={s.y} r="7" fill="#fff" stroke="#111" strokeWidth="2.5" />
            <text x={s.x} y={s.y + s.dy} textAnchor={s.anchor} className="route-label">
              {s.label.toUpperCase()}
            </text>
          </g>
        ))}
        {active && (
          <g className="route-parcel">
            <rect x="-11" y="-11" width="22" height="22" rx="4" fill="#111" />
            <path d="M-11 -2 H11 M0 -11 V11" stroke="#ff7a1a" strokeWidth="2" />
            <animateMotion dur="5.5s" repeatCount="indefinite" path={ROUTE} rotate="0" begin="0.9s" />
          </g>
        )}
      </svg>
    </div>
  );
}
