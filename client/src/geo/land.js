// Dotted-map data, precomputed by scripts/build-geo.mjs into public/geo/*.bin
// (Int16 pairs of lon*100, lat*100). Loading them is a tiny fetch with no map
// maths on the page, so nothing blocks scrolling.

export const ORIGIN = [78.9, 22.6]; // India

const cache = new Map();

export function loadDots(name) {
  if (!cache.has(name)) {
    cache.set(
      name,
      fetch(`/geo/${name}.bin`)
        .then((r) => {
          if (!r.ok) throw new Error(`map data ${name}: ${r.status}`);
          return r.arrayBuffer();
        })
        .then((buf) => new Int16Array(buf)),
    );
  }
  return cache.get(name);
}

// Globe dots packed as [sinLat, cosLat, sinLon, cosLon] per dot.
let packed = null;
export async function globeDots() {
  if (packed) return packed;
  const raw = await loadDots('globe');
  const out = new Float32Array((raw.length / 2) * 4);
  const k = Math.PI / 18000;
  for (let i = 0, j = 0; i < raw.length; i += 2, j += 4) {
    const lon = raw[i] * k;
    const lat = raw[i + 1] * k;
    out[j] = Math.sin(lat);
    out[j + 1] = Math.cos(lat);
    out[j + 2] = Math.sin(lon);
    out[j + 3] = Math.cos(lon);
  }
  packed = out;
  return out;
}

// Draws a flat dotted map into a canvas (equirectangular).
export async function drawFlatMap(canvas, { color = 'rgba(255,255,255,.35)', dot = 1.6, step = 2.2, highlight = null } = {}) {
  const raw = await loadDots(`flat-${step}`);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const project = (lon, lat) => [((lon + 180) / 360) * w, ((80 - lat) / 136) * h];
  ctx.fillStyle = color;
  for (let i = 0; i < raw.length; i += 2) {
    const [x, y] = project(raw[i] / 100, raw[i + 1] / 100);
    ctx.fillRect(x, y, dot, dot);
  }
  if (highlight) {
    const [x, y] = project(highlight[0], highlight[1]);
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
