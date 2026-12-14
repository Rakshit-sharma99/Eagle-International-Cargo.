import { useEffect, useRef, useState } from 'react';
import { geoDistance, geoInterpolate } from 'd3-geo';
import { globeDots } from '../../geo/land.js';
import { prefersReducedMotion } from '../../motion/lenis.js';
import { globeDestinations, globeOrigin } from '../../content/company.js';

const RAD = Math.PI / 180;
const ALPHAS = [0.16, 0.34, 0.6, 0.9];

function pack(lonlat) {
  const la = lonlat[1] * RAD;
  const lo = lonlat[0] * RAD;
  return [Math.sin(la), Math.cos(la), Math.sin(lo), Math.cos(lo)];
}

function layoutFor(w, h) {
  if (w < 768) return { R: w * 0.62, ox: w * 0.72, oy: h * 0.3 };
  // a full-height disc, centred a little past the right edge
  return { R: Math.min(h * 0.47, w * 0.3), ox: w * 0.885, oy: h * 0.5 };
}

// Night-side dotted globe. The atmosphere and sphere are static CSS; the canvas
// only draws the land dots, routes and tags, with no blur or per-dot styling,
// so it stays smooth.
export default function Globe({ className = '' }) {
  const wrap = useRef(null);
  const canvasRef = useRef(null);
  const [box, setBox] = useState(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const measure = () => setBox(layoutFor(el.clientWidth, el.clientHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !box) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    const { R } = box;
    const size = R * 2.7;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5, 1700 / size);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const C = size / 2;

    const still = prefersReducedMotion();
    let dots = null;
    let n = 0;
    let px = null;
    let py = null;
    let bucket = null;
    let cancelled = false;
    globeDots()
      .then((d) => {
        if (cancelled) return;
        dots = d;
        n = d.length / 4;
        px = new Float32Array(n);
        py = new Float32Array(n);
        bucket = new Uint8Array(n);
        if (still) draw(0);
      })
      .catch(() => {}); // routes and tags still draw without the dots

    const origin = globeOrigin.lonlat;
    const originP = pack(origin);
    const routes = globeDestinations.map((d, i) => {
      const interp = geoInterpolate(origin, d.lonlat);
      const steps = 96;
      const pts = new Float32Array(steps * 4);
      for (let k = 0; k < steps; k++) pts.set(pack(interp(k / (steps - 1))), k * 4);
      return { name: d.name.toUpperCase(), i, p: pack(d.lonlat), pts, steps, lift: 0.06 + geoDistance(origin, d.lonlat) * 0.1 };
    });

    const font = '400 11px "Space Mono", "IBM Plex Mono", monospace';
    let widths = {};
    const measure = () => {
      ctx.font = font;
      widths = {};
      [...routes.map((r) => r.name), globeOrigin.name.toUpperCase()].forEach((t) => {
        widths[t] = ctx.measureText(t).width;
      });
    };
    measure();
    document.fonts?.ready.then(measure);

    let frame = 0;
    let visible = true;
    let sL0 = 0;
    let cL0 = 1;
    let sP0 = 0;
    let cP0 = 1;
    const out = { x: 0, y: 0, z: 0 };
    const project = (a, o) => {
      const sLat = a[o];
      const cLat = a[o + 1];
      const sLon = a[o + 2];
      const cLon = a[o + 3];
      const cD = cLon * cL0 + sLon * sL0;
      const sD = sLon * cL0 - cLon * sL0;
      out.x = cLat * sD;
      out.y = cP0 * sLat - sP0 * cLat * cD;
      out.z = sP0 * sLat + cP0 * cLat * cD;
      return out;
    };

    let placed = [];
    const hits = (b) => placed.some((q) => b.x < q.x + q.w && b.x + b.w > q.x && b.y < q.y + q.h && b.y + b.h > q.y);
    const tag = (x, y, text, light) => {
      const tw = widths[text] || text.length * 7.5;
      const bx = x - tw / 2 - 9;
      let by = y - 40;
      if (hits({ x: bx, y: by, w: tw + 18, h: 24 })) by = y + 14;
      if (hits({ x: bx, y: by, w: tw + 18, h: 24 })) return;
      if (bx < 4 || bx + tw + 18 > size - 4) return;
      placed.push({ x: bx - 4, y: by - 4, w: tw + 26, h: 32 });
      ctx.fillStyle = light ? '#ffffff' : 'rgba(10,12,18,0.85)';
      ctx.fillRect(bx, by, tw + 18, 24);
      ctx.fillStyle = light ? '#05070d' : '#ffffff';
      ctx.fillText(text, bx + 9, by + 16);
    };

    const draw = (t) => {
      const lon0 = (52 + Math.sin(t / 16000) * 14) * RAD;
      const lat0 = 22 * RAD;
      sL0 = Math.sin(lon0);
      cL0 = Math.cos(lon0);
      sP0 = Math.sin(lat0);
      cP0 = Math.cos(lat0);
      ctx.clearRect(0, 0, size, size);

      // land dots, batched by brightness
      for (let i = 0; dots && i < n; i++) {
        const p = project(dots, i * 4);
        if (p.z <= 0) {
          bucket[i] = 255;
          continue;
        }
        px[i] = C + R * p.x;
        py[i] = C - R * p.y;
        bucket[i] = p.z < 0.25 ? 0 : p.z < 0.5 ? 1 : p.z < 0.75 ? 2 : 3;
      }
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = `rgba(232,238,255,${ALPHAS[b]})`;
        const s = 0.9 + b * 0.3;
        for (let i = 0; dots && i < n; i++) if (bucket[i] === b) ctx.fillRect(px[i], py[i], s, s);
      }

      // routes: thin orange lines with a soft trail; head and tail move between
      // samples (fractional) so they glide instead of stepping
      const cycle = 4200;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const at = (r, f) => {
        const pos = f * (r.steps - 1);
        const k = Math.min(r.steps - 2, Math.floor(pos));
        const u = pos - k;
        const a = project(r.pts, k * 4);
        const ax = a.x;
        const ay = a.y;
        const az = a.z;
        const b = project(r.pts, (k + 1) * 4);
        const lift = 1 + r.lift * Math.sin(Math.PI * f);
        return { x: C + R * (ax + (b.x - ax) * u) * lift, y: C - R * (ay + (b.y - ay) * u) * lift, z: az + (b.z - az) * u };
      };
      for (const r of routes) {
        const phase = ((t + r.i * 610) % (cycle * 1.35)) / cycle;
        const head = Math.min(1, phase);
        const tail = Math.max(0, phase - 0.42);
        if (tail >= 1 || head <= 0) continue;
        const n2 = Math.max(2, Math.ceil((head - tail) * 48));
        ctx.beginPath();
        let started = false;
        let hx = 0;
        let hy = 0;
        for (let k = 0; k <= n2; k++) {
          const p = at(r, tail + ((head - tail) * k) / n2);
          if (p.z < -0.04) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else ctx.lineTo(p.x, p.y);
          hx = p.x;
          hy = p.y;
        }
        ctx.strokeStyle = 'rgba(255,120,40,0.16)';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,145,60,0.95)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (started && phase < 1) {
          ctx.fillStyle = '#ffd2a8';
          ctx.beginPath();
          ctx.arc(hx, hy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // pins and tags
      ctx.font = font;
      placed = [];
      const o = project(originP, 0);
      const oVisible = o.z > 0.1;
      const ox = C + R * o.x;
      const oy = C - R * o.y;
      if (oVisible) placed.push({ x: ox - 50, y: oy - 46, w: 100, h: 34 });
      for (const r of routes) {
        const p = project(r.p, 0);
        if (p.z < 0.12) continue;
        const x = C + R * p.x;
        const y = C - R * p.y;
        ctx.globalAlpha = Math.min(1, (p.z - 0.12) / 0.3);
        ctx.fillStyle = 'rgba(255,110,30,0.35)';
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff6a1a';
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        tag(x, y, r.name, false);
        ctx.globalAlpha = 1;
      }
      if (oVisible) {
        const pulse = (t % 1800) / 1800;
        ctx.strokeStyle = `rgba(255,140,50,${1 - pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ox, oy, 6 + pulse * 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ff8a2a';
        ctx.beginPath();
        ctx.arc(ox, oy, 6, 0, Math.PI * 2);
        ctx.fill();
        placed = [];
        tag(ox, oy, globeOrigin.name.toUpperCase(), true);
      }
    };

    const loop = (t) => {
      if (visible && !document.hidden) draw(t);
      frame = still ? 0 : requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);
    frame = requestAnimationFrame(loop);
    if (still) draw(0);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [box]);

  const style = (k) =>
    box ? { left: box.ox - box.R * k, top: box.oy - box.R * k, width: box.R * k * 2, height: box.R * k * 2 } : { display: 'none' };

  return (
    <div ref={wrap} className={`relative ${className}`} aria-hidden="true">
      <div className="globe-glow globe-glow-warm absolute" style={style(1.45)} />
      <div className="globe-glow globe-glow-cold absolute" style={style(1.45)} />
      <div className="globe-body absolute rounded-full" style={style(1)} />
      <canvas ref={canvasRef} className="absolute" style={style(1.35)} />
    </div>
  );
}
